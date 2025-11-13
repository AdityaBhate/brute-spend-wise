import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { BrutalCard, BrutalCardContent, BrutalCardHeader, BrutalCardTitle } from "@/components/ui/brutal-card";
import { supabase } from "@/integrations/supabase/client";
import { Plus, Trash2, Edit, Filter } from "lucide-react";
import { AddExpenseDialog } from "@/components/AddExpenseDialog";
import { toast } from "sonner";
import { Navigation } from "@/components/Navigation";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";

interface Expense {
  id: string;
  amount: number;
  description: string;
  date: string;
  payment_method: string;
  category_id: string;
  categories: { name: string } | null;
}

interface Category {
  id: string;
  name: string;
}

const Expenses = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [paymentFilter, setPaymentFilter] = useState<string>("all");
  const [dateFilter, setDateFilter] = useState<string>("");

  useEffect(() => {
    if (!user) {
      navigate("/auth");
      return;
    }
    fetchData();
  }, [user, navigate]);

  const fetchData = async () => {
    try {
      const [expensesRes, categoriesRes] = await Promise.all([
        supabase
          .from("expenses")
          .select("*, categories(name)")
          .eq("user_id", user?.id)
          .order("date", { ascending: false }),
        supabase
          .from("categories")
          .select("id, name")
          .eq("user_id", user?.id)
          .order("name"),
      ]);

      if (expensesRes.data) setExpenses(expensesRes.data);
      if (categoriesRes.data) setCategories(categoriesRes.data);
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("Failed to load expenses");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this expense?")) return;

    try {
      const { error } = await supabase.from("expenses").delete().eq("id", id);
      if (error) throw error;
      toast.success("Expense deleted");
      fetchData();
    } catch (error: any) {
      toast.error(error.message || "Failed to delete expense");
    }
  };

  const filteredExpenses = expenses.filter((expense) => {
    if (categoryFilter !== "all" && expense.category_id !== categoryFilter) return false;
    if (paymentFilter !== "all" && expense.payment_method !== paymentFilter) return false;
    if (dateFilter && !expense.date.startsWith(dateFilter)) return false;
    return true;
  });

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
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black uppercase">Expenses</h1>
          <AddExpenseDialog onSuccess={fetchData}>
            <Button className="brutal-border brutal-shadow font-black w-full sm:w-auto">
              <Plus className="w-4 h-4 mr-2" />
              ADD
            </Button>
          </AddExpenseDialog>
        </div>

        {/* Filters */}
        <BrutalCard>
          <BrutalCardHeader>
            <BrutalCardTitle className="flex items-center gap-2">
              <Filter className="w-5 h-5" />
              Filters
            </BrutalCardTitle>
          </BrutalCardHeader>
          <BrutalCardContent className="flex flex-wrap gap-4">
            <div className="flex-1 min-w-[200px]">
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="brutal-border font-bold">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all" className="font-bold">All Categories</SelectItem>
                  {categories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id} className="font-bold">{cat.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex-1 min-w-[200px]">
              <Select value={paymentFilter} onValueChange={setPaymentFilter}>
                <SelectTrigger className="brutal-border font-bold">
                  <SelectValue placeholder="All Payment Methods" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all" className="font-bold">All Methods</SelectItem>
                  <SelectItem value="cash" className="font-bold">Cash</SelectItem>
                  <SelectItem value="upi" className="font-bold">UPI</SelectItem>
                  <SelectItem value="debit" className="font-bold">Debit Card</SelectItem>
                  <SelectItem value="credit" className="font-bold">Credit Card</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex-1 min-w-[200px]">
              <Input
                type="month"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="brutal-border font-bold"
                placeholder="Filter by month"
              />
            </div>
          </BrutalCardContent>
        </BrutalCard>

        {/* Expenses List */}
        <div className="space-y-4">
          {filteredExpenses.length === 0 ? (
            <BrutalCard className="p-8 text-center">
              <p className="text-xl font-bold text-muted-foreground">No expenses found</p>
            </BrutalCard>
          ) : (
            filteredExpenses.map((expense) => (
              <BrutalCard key={expense.id} className="p-4">
                <div className="flex justify-between items-start gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-2xl font-black">₹{Number(expense.amount).toFixed(2)}</span>
                      <span className="brutal-border brutal-shadow-sm px-3 py-1 text-xs font-black uppercase bg-secondary">
                        {expense.categories?.name || "Uncategorized"}
                      </span>
                      <span className="brutal-border brutal-shadow-sm px-3 py-1 text-xs font-black uppercase bg-muted">
                        {expense.payment_method}
                      </span>
                    </div>
                    {expense.description && (
                      <p className="text-sm font-bold text-muted-foreground">{expense.description}</p>
                    )}
                    <p className="text-xs font-bold text-muted-foreground mt-1">
                      {new Date(expense.date).toLocaleDateString()}
                    </p>
                  </div>
                  <Button
                    onClick={() => handleDelete(expense.id)}
                    variant="destructive"
                    size="sm"
                    className="brutal-border brutal-shadow-sm font-black"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </BrutalCard>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Expenses;