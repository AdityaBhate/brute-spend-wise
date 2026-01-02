import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { BrutalCard, BrutalCardContent, BrutalCardHeader, BrutalCardTitle } from "@/components/ui/brutal-card";
import { supabase } from "@/integrations/supabase/client";
import { Plus, Trash2 } from "lucide-react";
import { AddBudgetDialog } from "@/components/AddBudgetDialog";
import { toast } from "sonner";
import { Navigation } from "@/components/Navigation";
import { Progress } from "@/components/ui/progress";

interface Budget {
  id: string;
  amount: number;
  month: number;
  year: number;
  categories: { name: string } | null;
  category_id: string;
}

const Budgets = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [expenses, setExpenses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const currentDate = new Date();
  const [selectedMonth, setSelectedMonth] = useState(currentDate.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(currentDate.getFullYear());

  useEffect(() => {
    if (!user) {
      navigate("/auth");
      return;
    }
    fetchData();
  }, [user, navigate, selectedMonth, selectedYear]);

  const fetchData = async () => {
    try {
      const [budgetsRes, expensesRes] = await Promise.all([
        supabase
          .from("budgets")
          .select("*, categories(name)")
          .eq("user_id", user?.id)
          .eq("month", selectedMonth)
          .eq("year", selectedYear),
        supabase
          .from("expenses")
          .select("amount, category_id, date")
          .eq("user_id", user?.id),
      ]);

      if (budgetsRes.data) setBudgets(budgetsRes.data);
      if (expensesRes.data) setExpenses(expensesRes.data);
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("Failed to load budgets");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this budget?")) return;

    try {
      const { error } = await supabase.from("budgets").delete().eq("id", id);
      if (error) throw error;
      toast.success("Budget deleted");
      fetchData();
    } catch (error: any) {
      toast.error(error.message || "Failed to delete budget");
    }
  };

  const getSpentAmount = (categoryId: string) => {
    return expenses
      .filter((exp) => {
        const expDate = new Date(exp.date);
        return (
          exp.category_id === categoryId &&
          expDate.getMonth() + 1 === selectedMonth &&
          expDate.getFullYear() === selectedYear
        );
      })
      .reduce((sum, exp) => sum + Number(exp.amount), 0);
  };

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
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black uppercase">Budgets</h1>
          <AddBudgetDialog onSuccess={fetchData}>
            <Button className="brutal-border brutal-shadow font-black w-full sm:w-auto">
              <Plus className="w-4 h-4 mr-2" />
              SET BUDGET
            </Button>
          </AddBudgetDialog>
        </div>

        <BrutalCard>
          <BrutalCardHeader>
            <BrutalCardTitle>
              {new Date(selectedYear, selectedMonth - 1).toLocaleDateString("en-US", {
                month: "long",
                year: "numeric",
              })}
            </BrutalCardTitle>
          </BrutalCardHeader>
        </BrutalCard>

        {/* Budgets List */}
        <div className="space-y-4">
          {budgets.length === 0 ? (
            <BrutalCard className="p-8 text-center">
              <p className="text-xl font-bold text-muted-foreground">No budgets set for this month</p>
            </BrutalCard>
          ) : (
            budgets.map((budget) => {
              const spent = getSpentAmount(budget.category_id);
              const remaining = Number(budget.amount) - spent;
              const progress = (spent / Number(budget.amount)) * 100;
              const isOverBudget = spent > Number(budget.amount);

              return (
                <BrutalCard key={budget.id} className="p-4">
                  <div className="flex justify-between items-start gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <span className="text-2xl font-black">{budget.categories?.name || "Unknown"}</span>
                        {isOverBudget && (
                          <span className="brutal-border brutal-shadow-sm px-3 py-1 text-xs font-black uppercase bg-destructive text-destructive-foreground">
                            OVER BUDGET!
                          </span>
                        )}
                      </div>
                      <div className="space-y-3">
                        <div>
                          <div className="flex justify-between mb-1">
                            <span className="text-sm font-bold">Progress</span>
                            <span className="text-sm font-bold">{progress.toFixed(1)}%</span>
                          </div>
                          <Progress
                            value={Math.min(progress, 100)}
                            className={`h-3 brutal-border ${isOverBudget ? "[&>div]:bg-destructive" : ""}`}
                          />
                        </div>
                        <div className="flex justify-between text-sm font-bold">
                          <span>Spent: ₹{spent.toFixed(2)}</span>
                          <span>Budget: ₹{Number(budget.amount).toFixed(2)}</span>
                        </div>
                        <p
                          className={`text-sm font-bold ${
                            isOverBudget ? "text-destructive" : "text-primary"
                          }`}
                        >
                          {isOverBudget ? "Over by" : "Remaining"}: ₹{Math.abs(remaining).toFixed(2)}
                        </p>
                      </div>
                    </div>
                    <Button
                      onClick={() => handleDelete(budget.id)}
                      variant="destructive"
                      size="sm"
                      className="brutal-border brutal-shadow-sm font-black"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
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

export default Budgets;