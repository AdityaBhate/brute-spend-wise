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

export const AddBudgetDialog = ({ children, onSuccess }: { children: React.ReactNode; onSuccess: () => void }) => {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const currentDate = new Date();
  const [formData, setFormData] = useState({
    category_id: "",
    amount: "",
    month: (currentDate.getMonth() + 1).toString(),
    year: currentDate.getFullYear().toString(),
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
      const { error } = await supabase.from("budgets").insert({
        user_id: user?.id,
        category_id: formData.category_id,
        amount: parseFloat(formData.amount),
        month: parseInt(formData.month),
        year: parseInt(formData.year),
      });

      if (error) throw error;

      toast.success("Budget added successfully!");
      setOpen(false);
      setFormData({
        category_id: "",
        amount: "",
        month: (currentDate.getMonth() + 1).toString(),
        year: currentDate.getFullYear().toString(),
      });
      onSuccess();
    } catch (error: any) {
      toast.error(error.message || "Failed to add budget");
    } finally {
      setLoading(false);
    }
  };

  const months = [
    { value: "1", label: "January" },
    { value: "2", label: "February" },
    { value: "3", label: "March" },
    { value: "4", label: "April" },
    { value: "5", label: "May" },
    { value: "6", label: "June" },
    { value: "7", label: "July" },
    { value: "8", label: "August" },
    { value: "9", label: "September" },
    { value: "10", label: "October" },
    { value: "11", label: "November" },
    { value: "12", label: "December" },
  ];

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="brutal-border brutal-shadow sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl font-black uppercase">Set Budget</DialogTitle>
          <DialogDescription className="font-bold">Envelope budgeting for categories</DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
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
            <Label htmlFor="amount" className="font-bold uppercase">Budget Amount</Label>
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
            <Label htmlFor="month" className="font-bold uppercase">Month</Label>
            <Select value={formData.month} onValueChange={(value) => setFormData({ ...formData, month: value })}>
              <SelectTrigger className="brutal-border font-bold">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {months.map((m) => (
                  <SelectItem key={m.value} value={m.value} className="font-bold">
                    {m.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="year" className="font-bold uppercase">Year</Label>
            <Input
              id="year"
              type="number"
              value={formData.year}
              onChange={(e) => setFormData({ ...formData, year: e.target.value })}
              required
              className="brutal-border font-bold"
            />
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full brutal-border brutal-shadow font-black uppercase hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-brutal-sm transition-all"
          >
            {loading ? "Setting..." : "Set Budget"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};