import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { toast } from "sonner";

interface Category {
  id: string;
  name: string;
}

export const AddPaymentTodoDialog = ({ children, onSuccess }: { children: React.ReactNode; onSuccess: () => void }) => {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [formData, setFormData] = useState({
    description: "",
    amount: "",
    category_id: "",
    payment_method: "cash",
    due_date: "",
    notes: "",
  });

  useEffect(() => {
    if (open) {
      fetchCategories();
    }
  }, [open]);

  const fetchCategories = async () => {
    const { data } = await supabase
      .from("categories")
      .select("id, name")
      .eq("user_id", user?.id)
      .order("name");

    if (data) setCategories(data);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await supabase.from("payment_todos").insert({
        user_id: user?.id,
        description: formData.description,
        amount: parseFloat(formData.amount),
        category_id: formData.category_id || null,
        payment_method: formData.payment_method,
        due_date: formData.due_date || null,
        notes: formData.notes || null,
        is_completed: false,
      });

      if (error) throw error;

      toast.success("Payment todo added successfully!");
      setOpen(false);
      setFormData({
        description: "",
        amount: "",
        category_id: "",
        payment_method: "cash",
        due_date: "",
        notes: "",
      });
      onSuccess();
    } catch (error: any) {
      toast.error(error.message || "Failed to add payment todo");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="brutal-border brutal-shadow sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-black uppercase">Add Payment Todo</DialogTitle>
          <DialogDescription className="font-bold">Create a pending payment task</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="description" className="font-bold uppercase">Description</Label>
            <Input
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              required
              className="brutal-border font-bold"
              placeholder="What do you need to pay for?"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="amount" className="font-bold uppercase">Amount</Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              required
              className="brutal-border font-bold"
              placeholder="0.00"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="category" className="font-bold uppercase">Category</Label>
            <Select value={formData.category_id} onValueChange={(value) => setFormData({ ...formData, category_id: value })}>
              <SelectTrigger className="brutal-border font-bold">
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id} className="font-bold">
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="payment" className="font-bold uppercase">Payment Method</Label>
            <Select value={formData.payment_method} onValueChange={(value) => setFormData({ ...formData, payment_method: value })}>
              <SelectTrigger className="brutal-border font-bold">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="cash" className="font-bold">Cash</SelectItem>
                <SelectItem value="upi" className="font-bold">UPI</SelectItem>
                <SelectItem value="debit" className="font-bold">Debit Card</SelectItem>
                <SelectItem value="credit" className="font-bold">Credit Card</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="due_date" className="font-bold uppercase">Due Date (Optional)</Label>
            <Input
              id="due_date"
              type="date"
              value={formData.due_date}
              onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
              className="brutal-border font-bold"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes" className="font-bold uppercase">Notes (Optional)</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="brutal-border font-bold"
              placeholder="Additional details..."
              rows={3}
            />
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full brutal-border brutal-shadow font-black uppercase hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-brutal-sm transition-all"
          >
            {loading ? "Adding..." : "Add Payment Todo"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};
