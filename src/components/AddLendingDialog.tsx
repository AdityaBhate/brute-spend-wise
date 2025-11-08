import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { toast } from "sonner";

export const AddLendingDialog = ({ children, onSuccess }: { children: React.ReactNode; onSuccess: () => void }) => {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    borrower_name: "",
    amount: "",
    description: "",
    lent_date: new Date().toISOString().split("T")[0],
    due_date: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await supabase.from("lending").insert({
        user_id: user?.id,
        borrower_name: formData.borrower_name,
        amount: parseFloat(formData.amount),
        description: formData.description,
        lent_date: formData.lent_date,
        due_date: formData.due_date || null,
      });

      if (error) throw error;

      toast.success("Lending record added successfully!");
      setOpen(false);
      setFormData({
        borrower_name: "",
        amount: "",
        description: "",
        lent_date: new Date().toISOString().split("T")[0],
        due_date: "",
      });
      onSuccess();
    } catch (error: any) {
      toast.error(error.message || "Failed to add lending record");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="brutal-border brutal-shadow sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl font-black uppercase">Add Lending</DialogTitle>
          <DialogDescription className="font-bold">Track money you lent</DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="borrower_name" className="font-bold uppercase">Borrower Name</Label>
            <Input
              id="borrower_name"
              value={formData.borrower_name}
              onChange={(e) => setFormData({ ...formData, borrower_name: e.target.value })}
              required
              className="brutal-border font-bold"
              placeholder="Who did you lend to?"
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
            <Label htmlFor="lent_date" className="font-bold uppercase">Lent Date</Label>
            <Input
              id="lent_date"
              type="date"
              value={formData.lent_date}
              onChange={(e) => setFormData({ ...formData, lent_date: e.target.value })}
              required
              className="brutal-border font-bold"
            />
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
            <Label htmlFor="description" className="font-bold uppercase">Description</Label>
            <Input
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="brutal-border font-bold"
              placeholder="Notes about this lending"
            />
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full brutal-border brutal-shadow font-black uppercase hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-brutal-sm transition-all"
          >
            {loading ? "Adding..." : "Add Lending"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};