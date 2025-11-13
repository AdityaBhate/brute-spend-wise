import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { BrutalCard, BrutalCardContent, BrutalCardDescription, BrutalCardHeader, BrutalCardTitle } from "@/components/ui/brutal-card";
import { supabase } from "@/integrations/supabase/client";
import { LogOut, Plus, TrendingUp, TrendingDown, Wallet } from "lucide-react";
import { AddExpenseDialog } from "@/components/AddExpenseDialog";
import { AddEarningDialog } from "@/components/AddEarningDialog";
import { toast } from "sonner";
import { Navigation } from "@/components/Navigation";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";

interface DashboardStats {
  totalEarnings: number;
  totalExpenses: number;
  balance: number;
  monthlyExpenses: number;
}

const Dashboard = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats>({
    totalEarnings: 0,
    totalExpenses: 0,
    balance: 0,
    monthlyExpenses: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate("/auth");
      return;
    }
    fetchStats();
  }, [user, navigate]);

  const fetchStats = async () => {
    try {
      const currentMonth = new Date().getMonth() + 1;
      const currentYear = new Date().getFullYear();

      const { data: earnings } = await supabase
        .from("earnings")
        .select("amount")
        .eq("user_id", user?.id);

      const { data: expenses } = await supabase
        .from("expenses")
        .select("amount, date")
        .eq("user_id", user?.id);

      const totalEarnings = earnings?.reduce((sum, e) => sum + Number(e.amount), 0) || 0;
      const totalExpenses = expenses?.reduce((sum, e) => sum + Number(e.amount), 0) || 0;

      const monthlyExpenses = expenses
        ?.filter((e) => {
          const date = new Date(e.date);
          return date.getMonth() + 1 === currentMonth && date.getFullYear() === currentYear;
        })
        .reduce((sum, e) => sum + Number(e.amount), 0) || 0;

      setStats({
        totalEarnings,
        totalExpenses,
        balance: totalEarnings - totalExpenses,
        monthlyExpenses,
      });
    } catch (error) {
      console.error("Error fetching stats:", error);
      toast.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/auth");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-2xl font-black uppercase">Loading...</div>
      </div>
    );
  }

  const COLORS = ["#2BBBA4", "#FF6B9D", "#FFD23F", "#8B5CF6"];

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <Navigation />

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="brutal-border brutal-shadow-sm p-2 sm:p-3 bg-primary">
              <Wallet className="w-6 h-6 sm:w-8 sm:h-8" />
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-black uppercase">Dashboard</h1>
          </div>
          <Button
            onClick={handleSignOut}
            variant="outline"
            className="brutal-border brutal-shadow hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-brutal-sm transition-all font-black w-full sm:w-auto"
          >
            <LogOut className="w-4 h-4 mr-2" />
            SIGN OUT
          </Button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <BrutalCard className="p-6 bg-primary">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-bold uppercase text-primary-foreground/80">Total Earnings</p>
                <p className="text-3xl font-black mt-2">₹{stats.totalEarnings.toFixed(2)}</p>
              </div>
              <TrendingUp className="w-8 h-8" />
            </div>
          </BrutalCard>

          <BrutalCard className="p-6 bg-destructive text-destructive-foreground">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-bold uppercase opacity-80">Total Expenses</p>
                <p className="text-3xl font-black mt-2">₹{stats.totalExpenses.toFixed(2)}</p>
              </div>
              <TrendingDown className="w-8 h-8" />
            </div>
          </BrutalCard>

          <BrutalCard className="p-6 bg-secondary">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-bold uppercase text-secondary-foreground/80">Balance</p>
                <p className="text-3xl font-black mt-2">₹{stats.balance.toFixed(2)}</p>
              </div>
              <Wallet className="w-8 h-8" />
            </div>
          </BrutalCard>
        </div>

        {/* Quick Actions */}
        <BrutalCard>
          <BrutalCardHeader>
            <BrutalCardTitle>Quick Actions</BrutalCardTitle>
            <BrutalCardDescription>Add earnings or expenses</BrutalCardDescription>
          </BrutalCardHeader>
          <BrutalCardContent className="flex gap-4 flex-wrap">
            <AddEarningDialog onSuccess={fetchStats}>
              <Button className="brutal-border brutal-shadow hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-brutal-sm transition-all font-black flex-1 sm:flex-none">
                <Plus className="w-4 h-4 mr-2" />
                ADD EARNING
              </Button>
            </AddEarningDialog>

            <AddExpenseDialog onSuccess={fetchStats}>
              <Button variant="destructive" className="brutal-border brutal-shadow hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-brutal-sm transition-all font-black flex-1 sm:flex-none">
                <Plus className="w-4 h-4 mr-2" />
                ADD EXPENSE
              </Button>
            </AddExpenseDialog>
          </BrutalCardContent>
        </BrutalCard>

        {/* Monthly Overview */}
        <BrutalCard>
          <BrutalCardHeader>
            <BrutalCardTitle>This Month</BrutalCardTitle>
            <BrutalCardDescription>
              {new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" })}
            </BrutalCardDescription>
          </BrutalCardHeader>
          <BrutalCardContent>
            <div className="flex justify-between items-center p-4 brutal-border bg-muted">
              <span className="font-bold uppercase">Monthly Expenses</span>
              <span className="text-2xl font-black">₹{stats.monthlyExpenses.toFixed(2)}</span>
            </div>
          </BrutalCardContent>
        </BrutalCard>
      </div>
    </div>
  );
};

export default Dashboard;
