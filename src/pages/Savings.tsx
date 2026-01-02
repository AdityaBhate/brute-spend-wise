import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { BrutalCard } from "@/components/ui/brutal-card";
import { supabase } from "@/integrations/supabase/client";
import { Plus, Trash2, TrendingUp } from "lucide-react";
import { AddSavingsDialog } from "@/components/AddSavingsDialog";
import { toast } from "sonner";
import { Navigation } from "@/components/Navigation";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

interface Savings {
  id: string;
  goal_name: string;
  target_amount: number;
  current_amount: number;
  deadline: string | null;
  description: string;
  is_completed: boolean;
}

const Savings = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [savings, setSavings] = useState<Savings[]>([]);
  const [loading, setLoading] = useState(true);
  const [addAmount, setAddAmount] = useState("");
  const [selectedSavings, setSelectedSavings] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      navigate("/auth");
      return;
    }
    fetchData();
  }, [user, navigate]);

  const fetchData = async () => {
    try {
      const { data } = await supabase
        .from("savings")
        .select("*")
        .eq("user_id", user?.id)
        .order("is_completed", { ascending: true })
        .order("deadline", { ascending: true });

      if (data) setSavings(data);
    } catch (error) {
      console.error("Error fetching savings:", error);
      toast.error("Failed to load savings goals");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this savings goal?")) return;

    try {
      const { error } = await supabase.from("savings").delete().eq("id", id);
      if (error) throw error;
      toast.success("Savings goal deleted");
      fetchData();
    } catch (error: any) {
      toast.error(error.message || "Failed to delete savings goal");
    }
  };

  const handleAddAmount = async () => {
    if (!selectedSavings || !addAmount) return;

    const saving = savings.find((s) => s.id === selectedSavings);
    if (!saving) return;

    const amount = parseFloat(addAmount);
    const newCurrentAmount = saving.current_amount + amount;
    const isCompleted = newCurrentAmount >= saving.target_amount;

    try {
      const { error } = await supabase
        .from("savings")
        .update({
          current_amount: newCurrentAmount,
          is_completed: isCompleted,
        })
        .eq("id", selectedSavings);

      if (error) throw error;
      toast.success(isCompleted ? "Goal completed! 🎉" : "Amount added to savings!");
      setSelectedSavings(null);
      setAddAmount("");
      fetchData();
    } catch (error: any) {
      toast.error(error.message || "Failed to add amount");
    }
  };

  const totalTarget = savings.reduce((sum, s) => sum + Number(s.target_amount), 0);
  const totalSaved = savings.reduce((sum, s) => sum + Number(s.current_amount), 0);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-2xl font-black uppercase">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <Navigation />

        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black uppercase">Savings</h1>
          <AddSavingsDialog onSuccess={fetchData}>
            <Button className="brutal-border brutal-shadow font-black w-full sm:w-auto">
              <Plus className="w-4 h-4 mr-2" />
              ADD GOAL
            </Button>
          </AddSavingsDialog>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <BrutalCard className="p-6 bg-primary">
            <p className="text-sm font-bold uppercase opacity-80">Total Saved</p>
            <p className="text-3xl font-black mt-2">₹{totalSaved.toFixed(2)}</p>
          </BrutalCard>

          <BrutalCard className="p-6 bg-secondary">
            <p className="text-sm font-bold uppercase opacity-80">Total Target</p>
            <p className="text-3xl font-black mt-2">₹{totalTarget.toFixed(2)}</p>
          </BrutalCard>
        </div>

        {/* Savings Goals */}
        <div className="space-y-4">
          {savings.length === 0 ? (
            <BrutalCard className="p-8 text-center">
              <p className="text-xl font-bold text-muted-foreground">No savings goals yet</p>
            </BrutalCard>
          ) : (
            savings.map((saving) => {
              const progress = (Number(saving.current_amount) / Number(saving.target_amount)) * 100;
              const remaining = Number(saving.target_amount) - Number(saving.current_amount);
              
              return (
                <BrutalCard key={saving.id} className="p-4">
                  <div className="flex justify-between items-start gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="text-2xl font-black">{saving.goal_name}</span>
                        {saving.is_completed && (
                          <span className="brutal-border brutal-shadow-sm px-3 py-1 text-xs font-black uppercase bg-primary">
                            COMPLETED 🎉
                          </span>
                        )}
                      </div>
                      <div className="space-y-3">
                        <div>
                          <div className="flex justify-between mb-1">
                            <span className="text-sm font-bold">Progress</span>
                            <span className="text-sm font-bold">{progress.toFixed(1)}%</span>
                          </div>
                          <Progress value={progress} className="h-3 brutal-border" />
                        </div>
                        <div className="flex justify-between text-sm font-bold">
                          <span>Saved: ₹{Number(saving.current_amount).toFixed(2)}</span>
                          <span>Target: ₹{Number(saving.target_amount).toFixed(2)}</span>
                        </div>
                        {!saving.is_completed && (
                          <p className="text-sm font-bold text-destructive">
                            Remaining: ₹{remaining.toFixed(2)}
                          </p>
                        )}
                        {saving.deadline && (
                          <p className="text-xs font-bold text-muted-foreground">
                            Deadline: {new Date(saving.deadline).toLocaleDateString()}
                          </p>
                        )}
                        {saving.description && (
                          <p className="text-sm font-bold text-muted-foreground">{saving.description}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {!saving.is_completed && (
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button
                              onClick={() => setSelectedSavings(saving.id)}
                              className="brutal-border brutal-shadow-sm font-black"
                              size="sm"
                            >
                              <TrendingUp className="w-4 h-4 mr-1" />
                              ADD
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="brutal-border brutal-shadow">
                            <DialogHeader>
                              <DialogTitle className="text-2xl font-black uppercase">Add to Savings</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4">
                              <div>
                                <Label className="font-bold uppercase">Goal</Label>
                                <p className="text-lg font-black">{saving.goal_name}</p>
                              </div>
                              <div>
                                <Label className="font-bold uppercase">Remaining</Label>
                                <p className="text-lg font-black">₹{remaining.toFixed(2)}</p>
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor="add_amount" className="font-bold uppercase">Amount to Add</Label>
                                <Input
                                  id="add_amount"
                                  type="number"
                                  step="0.01"
                                  value={addAmount}
                                  onChange={(e) => setAddAmount(e.target.value)}
                                  className="brutal-border font-bold"
                                  placeholder="0.00"
                                />
                              </div>
                              <Button
                                onClick={handleAddAmount}
                                className="w-full brutal-border brutal-shadow font-black uppercase"
                              >
                                Add to Savings
                              </Button>
                            </div>
                          </DialogContent>
                        </Dialog>
                      )}
                      <Button
                        onClick={() => handleDelete(saving.id)}
                        variant="destructive"
                        size="sm"
                        className="brutal-border brutal-shadow-sm font-black"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </BrutalCard>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default Savings;