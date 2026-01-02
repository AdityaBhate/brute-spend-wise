import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { BrutalCard, BrutalCardContent, BrutalCardHeader, BrutalCardTitle } from "@/components/ui/brutal-card";
import { supabase } from "@/integrations/supabase/client";
import { Plus, Trash2, CheckCircle2, Circle, Calendar, Filter } from "lucide-react";
import { AddPaymentTodoDialog } from "@/components/AddPaymentTodoDialog";
import { toast } from "sonner";
import { Navigation } from "@/components/Navigation";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface PaymentTodo {
  id: string;
  description: string;
  amount: number;
  category_id: string | null;
  payment_method: string;
  is_completed: boolean;
  due_date: string | null;
  notes: string | null;
  created_at: string;
  completed_at: string | null;
  categories: { name: string } | null;
}

interface Category {
  id: string;
  name: string;
}

const PaymentTodos = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [todos, setTodos] = useState<PaymentTodo[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>("pending");

  useEffect(() => {
    if (!user) {
      navigate("/auth");
      return;
    }
    fetchData();
  }, [user, navigate]);

  const fetchData = async () => {
    try {
      const [todosRes, categoriesRes] = await Promise.all([
        supabase
          .from("payment_todos")
          .select("*, categories(name)")
          .eq("user_id", user?.id)
          .order("created_at", { ascending: false }),
        supabase
          .from("categories")
          .select("id, name")
          .eq("user_id", user?.id)
          .order("name"),
      ]);

      if (todosRes.data) setTodos(todosRes.data);
      if (categoriesRes.data) setCategories(categoriesRes.data);
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("Failed to load payment todos");
    } finally {
      setLoading(false);
    }
  };

  const handleComplete = async (todo: PaymentTodo) => {
    if (!confirm("Mark this payment todo as complete? This will add it as an expense to your dashboard.")) return;

    try {
      // Start transaction-like operations
      // 1. Add to expenses table
      const { error: expenseError } = await supabase.from("expenses").insert({
        user_id: user?.id,
        amount: todo.amount,
        category_id: todo.category_id,
        payment_method: todo.payment_method,
        description: todo.description + (todo.notes ? ` (${todo.notes})` : ""),
        date: new Date().toISOString().split("T")[0],
      });

      if (expenseError) throw expenseError;

      // 2. Mark todo as completed
      const { error: updateError } = await supabase
        .from("payment_todos")
        .update({
          is_completed: true,
          completed_at: new Date().toISOString(),
        })
        .eq("id", todo.id);

      if (updateError) throw updateError;

      toast.success("Payment todo completed and added to expenses!");
      fetchData();
    } catch (error: any) {
      toast.error(error.message || "Failed to complete payment todo");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this payment todo?")) return;

    try {
      const { error } = await supabase.from("payment_todos").delete().eq("id", id);
      if (error) throw error;
      toast.success("Payment todo deleted");
      fetchData();
    } catch (error: any) {
      toast.error(error.message || "Failed to delete payment todo");
    }
  };

  const filteredTodos = todos.filter((todo) => {
    if (statusFilter === "pending") return !todo.is_completed;
    if (statusFilter === "completed") return todo.is_completed;
    return true;
  });

  const pendingTotal = todos
    .filter((t) => !t.is_completed)
    .reduce((sum, t) => sum + Number(t.amount), 0);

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
          <h1 className="text-3xl md:text-5xl font-black uppercase">Payment Todos</h1>
          <AddPaymentTodoDialog onSuccess={fetchData}>
            <Button className="brutal-border brutal-shadow font-black w-full sm:w-auto">
              <Plus className="w-4 h-4 mr-2" />
              ADD TODO
            </Button>
          </AddPaymentTodoDialog>
        </div>

        {/* Summary Card */}
        <BrutalCard className="bg-accent/20">
          <BrutalCardContent className="p-4 md:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <span className="font-black uppercase text-sm md:text-base">Total Pending Payments:</span>
              <span className="text-2xl md:text-3xl font-black">₹{pendingTotal.toFixed(2)}</span>
            </div>
          </BrutalCardContent>
        </BrutalCard>

        {/* Filters */}
        <BrutalCard>
          <BrutalCardHeader>
            <BrutalCardTitle className="flex items-center gap-2">
              <Filter className="w-5 h-5" />
              Filter
            </BrutalCardTitle>
          </BrutalCardHeader>
          <BrutalCardContent className="flex flex-wrap gap-4">
            <div className="flex-1 min-w-[200px]">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="brutal-border font-bold">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all" className="font-bold">All Todos</SelectItem>
                  <SelectItem value="pending" className="font-bold">Pending Only</SelectItem>
                  <SelectItem value="completed" className="font-bold">Completed Only</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </BrutalCardContent>
        </BrutalCard>

        {/* Todos List */}
        <div className="space-y-4">
          {filteredTodos.length === 0 ? (
            <BrutalCard className="p-8 text-center">
              <p className="text-xl font-bold text-muted-foreground">
                {statusFilter === "pending" ? "No pending payment todos" : "No payment todos found"}
              </p>
            </BrutalCard>
          ) : (
            filteredTodos.map((todo) => (
              <BrutalCard
                key={todo.id}
                className={`p-4 ${todo.is_completed ? "opacity-60 bg-muted/50" : ""}`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                  <div className="flex-1 space-y-2">
                    <div className="flex items-start gap-3">
                      {todo.is_completed ? (
                        <CheckCircle2 className="w-6 h-6 text-primary flex-shrink-0 mt-1" />
                      ) : (
                        <Circle className="w-6 h-6 text-muted-foreground flex-shrink-0 mt-1" />
                      )}
                      <div className="flex-1 space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xl md:text-2xl font-black">₹{Number(todo.amount).toFixed(2)}</span>
                          {todo.categories && (
                            <span className="brutal-border brutal-shadow-sm px-3 py-1 text-xs font-black uppercase bg-secondary">
                              {todo.categories.name}
                            </span>
                          )}
                          <span className="brutal-border brutal-shadow-sm px-3 py-1 text-xs font-black uppercase bg-muted">
                            {todo.payment_method}
                          </span>
                          {todo.is_completed && (
                            <span className="brutal-border brutal-shadow-sm px-3 py-1 text-xs font-black uppercase bg-primary text-white">
                              COMPLETED
                            </span>
                          )}
                        </div>
                        <p className="font-bold text-base">{todo.description}</p>
                        {todo.notes && (
                          <p className="text-sm font-bold text-muted-foreground">{todo.notes}</p>
                        )}
                        <div className="flex flex-wrap gap-2 text-xs font-bold text-muted-foreground">
                          {todo.due_date && (
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              Due: {new Date(todo.due_date).toLocaleDateString()}
                            </span>
                          )}
                          {todo.is_completed && todo.completed_at && (
                            <span>Completed: {new Date(todo.completed_at).toLocaleDateString()}</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex sm:flex-col gap-2 w-full sm:w-auto">
                    {!todo.is_completed && (
                      <Button
                        onClick={() => handleComplete(todo)}
                        className="brutal-border brutal-shadow-sm font-black flex-1 sm:flex-none"
                        size="sm"
                      >
                        <CheckCircle2 className="w-4 h-4 mr-2" />
                        <span className="hidden sm:inline">Complete</span>
                        <span className="sm:hidden">Done</span>
                      </Button>
                    )}
                    <Button
                      onClick={() => handleDelete(todo.id)}
                      variant="destructive"
                      size="sm"
                      className="brutal-border brutal-shadow-sm font-black flex-1 sm:flex-none"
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

export default PaymentTodos;
