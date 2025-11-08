import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { toast } from "sonner";

interface Category {
  id: string;
  name: string;
}

export const AddRecurringDialog = ({ children, onSuccess }: { children: React.ReactNode; onSuccess: () => void }) => {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [formData, setFormData] = useState({
    name: "",
    amount: "",
    category_id: "",
    frequency: "monthly",
    start_date: new Date().toISOString().split("T")[0],
    end_date: "",
    payment_method: "upi",
    description: "",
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

  const calculateNextDueDate = (startDate: string, frequency: string) => {
    const date = new Date(startDate);
    if (frequency === "monthly") {
      date.setMonth(date.getMonth() + 1);
    } else if (frequency === "weekly") {
      date.setDate(date.getDate() + 7);
    } else if (frequency === "yearly") {
      date.setFullYear(date.getFullYear() + 1);
    }
    return date.toISOString().split("T")[0];
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const nextDueDate = calculateNextDueDate(formData.start_date, formData.frequency);
      
      const { error } = await supabase.from("recurring_expenses").insert({
        user_id: user?.id,
        name: formData.name,
        amount: parseFloat(formData.amount),
        category_id: formData.category_id || null,
        frequency: formData.frequency,
        start_date: formData.start_date,
        end_date: formData.end_date || null,
        next_due_date: nextDueDate,
        payment_method: formData.payment_method,
        description: formData.description,
      });

      if (error) throw error;

      toast.success("Recurring expense added successfully!");
      setOpen(false);
      setFormData({
        name: "",
        amount: "",
        category_id: "",
        frequency: "monthly",
        start_date: new Date().toISOString().split("T")[0],
        end_date: "",
        payment_method: "upi",
        description: "",
      });
      onSuccess();
    } catch (error: any) {
      toast.error(error.message || "Failed to add recurring expense");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="brutal-border brutal-shadow sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-black uppercase">Add Recurring</DialogTitle>
          <DialogDescription className="font-bold">EMIs, subscriptions, etc.</DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name" className="font-bold uppercase">Name</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
              className="brutal-border font-bold"
              placeholder="Netflix, Car EMI, etc."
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
            <Label htmlFor="frequency" className="font-bold uppercase">Frequency</Label>
            <Select value={formData.frequency} onValueChange={(value) => setFormData({ ...formData, frequency: value })}>
              <SelectTrigger className="brutal-border font-bold">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="monthly" className="font-bold">Monthly</SelectItem>
                <SelectItem value="weekly" className="font-bold">Weekly</SelectItem>
                <SelectItem value="yearly" className="font-bold">Yearly</SelectItem>
              </SelectContent>
            </Select>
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
            <Label htmlFor="start_date" className="font-bold uppercase">Start Date</Label>
            <Input
              id="start_date"
              type="date"
              value={formData.start_date}
              onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
              required
              className="brutal-border font-bold"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="end_date" className="font-bold uppercase">End Date (Optional)</Label>
            <Input
              id="end_date"
              type="date"
              value={formData.end_date}
              onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
              className="brutal-border font-bold"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description" className="font-bold uppercase">Description</Label>
            <Input
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="brutal-border font-bold"
              placeholder="Additional notes"
            />
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full brutal-border brutal-shadow font-black uppercase hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-brutal-sm transition-all"
          >
            {loading ? "Adding..." : "Add Recurring"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};