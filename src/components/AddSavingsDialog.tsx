import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { toast } from "sonner";

export const AddSavingsDialog = ({ children, onSuccess }: { children: React.ReactNode; onSuccess: () => void }) => {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    goal_name: "",
    target_amount: "",
    current_amount: "",
    deadline: "",
    description: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await supabase.from("savings").insert({
        user_id: user?.id,
        goal_name: formData.goal_name,
        target_amount: parseFloat(formData.target_amount),
        current_amount: parseFloat(formData.current_amount || "0"),
        deadline: formData.deadline || null,
        description: formData.description,
      });

      if (error) throw error;

      toast.success("Savings goal added successfully!");
      setOpen(false);
      setFormData({
        goal_name: "",
        target_amount: "",
        current_amount: "",
        deadline: "",
        description: "",
      });
      onSuccess();
    } catch (error: any) {
      toast.error(error.message || "Failed to add savings goal");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="brutal-border brutal-shadow sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl font-black uppercase">Add Savings Goal</DialogTitle>
          <DialogDescription className="font-bold">Set a new financial goal</DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="goal_name" className="font-bold uppercase">Goal Name</Label>
            <Input
              id="goal_name"
              value={formData.goal_name}
              onChange={(e) => setFormData({ ...formData, goal_name: e.target.value })}
              required
              className="brutal-border font-bold"
              placeholder="New Car, Vacation, Emergency Fund"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="target_amount" className="font-bold uppercase">Target Amount</Label>
            <Input
              id="target_amount"
              type="number"
              step="0.01"
              value={formData.target_amount}
              onChange={(e) => setFormData({ ...formData, target_amount: e.target.value })}
              required
              className="brutal-border font-bold"
              placeholder="0.00"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="current_amount" className="font-bold uppercase">Current Amount</Label>
            <Input
              id="current_amount"
              type="number"
              step="0.01"
              value={formData.current_amount}
              onChange={(e) => setFormData({ ...formData, current_amount: e.target.value })}
              className="brutal-border font-bold"
              placeholder="0.00"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="deadline" className="font-bold uppercase">Deadline (Optional)</Label>
            <Input
              id="deadline"
              type="date"
              value={formData.deadline}
              onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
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
              placeholder="Why are you saving?"
            />
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full brutal-border brutal-shadow font-black uppercase hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-brutal-sm transition-all"
          >
            {loading ? "Adding..." : "Add Goal"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};