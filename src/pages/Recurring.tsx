import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { BrutalCard } from "@/components/ui/brutal-card";
import { supabase } from "@/integrations/supabase/client";
import { Plus, Trash2, ToggleLeft, ToggleRight } from "lucide-react";
import { AddRecurringDialog } from "@/components/AddRecurringDialog";
import { toast } from "sonner";
import { Navigation } from "@/components/Navigation";

interface RecurringExpense {
  id: string;
  name: string;
  amount: number;
  frequency: string;
  start_date: string;
  end_date: string | null;
  next_due_date: string;
  is_active: boolean;
  payment_method: string;
  description: string;
  category_id: string | null;
}

const Recurring = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [recurring, setRecurring] = useState<RecurringExpense[]>([]);
  const [loading, setLoading] = useState(true);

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
        .from("recurring_expenses")
        .select("*")
        .eq("user_id", user?.id)
        .order("next_due_date", { ascending: true });

      if (data) setRecurring(data);
    } catch (error) {
      console.error("Error fetching recurring expenses:", error);
      toast.error("Failed to load recurring expenses");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this recurring expense?")) return;

    try {
      const { error } = await supabase.from("recurring_expenses").delete().eq("id", id);
      if (error) throw error;
      toast.success("Recurring expense deleted");
      fetchData();
    } catch (error: any) {
      toast.error(error.message || "Failed to delete recurring expense");
    }
  };

  const handleToggleActive = async (id: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from("recurring_expenses")
        .update({ is_active: !currentStatus })
        .eq("id", id);

      if (error) throw error;
      toast.success(currentStatus ? "Deactivated" : "Activated");
      fetchData();
    } catch (error: any) {
      toast.error(error.message || "Failed to update status");
    }
  };

  const totalMonthly = recurring
    .filter((r) => r.is_active && r.frequency === "monthly")
    .reduce((sum, r) => sum + Number(r.amount), 0);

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
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black uppercase">Recurring</h1>
          <AddRecurringDialog onSuccess={fetchData}>
            <Button className="brutal-border brutal-shadow font-black w-full sm:w-auto">
              <Plus className="w-4 h-4 mr-2" />
              ADD
            </Button>
          </AddRecurringDialog>
        </div>

        {/* Summary */}
        <BrutalCard className="p-6 bg-primary">
          <p className="text-sm font-bold uppercase opacity-80">Active Monthly</p>
          <p className="text-3xl font-black mt-2">₹{totalMonthly.toFixed(2)}</p>
        </BrutalCard>

        {/* Recurring List */}
        <div className="space-y-4">
          {recurring.length === 0 ? (
            <BrutalCard className="p-8 text-center">
              <p className="text-xl font-bold text-muted-foreground">No recurring expenses found</p>
            </BrutalCard>
          ) : (
            recurring.map((item) => (
              <BrutalCard key={item.id} className="p-4">
                <div className="flex justify-between items-start gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-2xl font-black">{item.name}</span>
                      {!item.is_active && (
                        <span className="brutal-border brutal-shadow-sm px-3 py-1 text-xs font-black uppercase bg-muted">
                          INACTIVE
                        </span>
                      )}
                      <span className="brutal-border brutal-shadow-sm px-3 py-1 text-xs font-black uppercase bg-secondary">
                        {item.frequency}
                      </span>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-bold">
                        Amount: <span className="text-lg">₹{Number(item.amount).toFixed(2)}</span>
                      </p>
                      <p className="text-sm font-bold">Payment: {item.payment_method}</p>
                      <p className="text-sm font-bold text-primary">
                        Next Due: {new Date(item.next_due_date).toLocaleDateString()}
                      </p>
                      {item.description && (
                        <p className="text-sm font-bold text-muted-foreground">{item.description}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      onClick={() => handleToggleActive(item.id, item.is_active)}
                      className="brutal-border brutal-shadow-sm font-black"
                      size="sm"
                      variant={item.is_active ? "default" : "outline"}
                    >
                      {item.is_active ? <ToggleRight className="w-4 h-4" /> : <ToggleLeft className="w-4 h-4" />}
                    </Button>
                    <Button
                      onClick={() => handleDelete(item.id)}
                      variant="destructive"
                      size="sm"
                      className="brutal-border brutal-shadow-sm font-black"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </BrutalCard>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Recurring;