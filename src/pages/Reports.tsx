import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/lib/auth";
import { BrutalCard, BrutalCardContent, BrutalCardHeader, BrutalCardTitle } from "@/components/ui/brutal-card";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Navigation } from "@/components/Navigation";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts";

interface CategorySpend {
  name: string;
  value: number;
}

interface MonthlyData {
  month: string;
  earnings: number;
  expenses: number;
}

const COLORS = ["#2BBBA4", "#FF6B9D", "#FFD23F", "#8B5CF6", "#F97316", "#06B6D4", "#10B981", "#EF4444"];

const Reports = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [categoryData, setCategoryData] = useState<CategorySpend[]>([]);
  const [monthlyData, setMonthlyData] = useState<MonthlyData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate("/auth");
      return;
    }
    fetchReports();
  }, [user, navigate]);

  const fetchReports = async () => {
    try {
      // Fetch category breakdown
      const { data: expenses } = await supabase
        .from("expenses")
        .select("amount, categories(name)")
        .eq("user_id", user?.id);

      if (expenses) {
        const categoryMap = new Map<string, number>();
        expenses.forEach((exp: any) => {
          const name = exp.categories?.name || "Uncategorized";
          categoryMap.set(name, (categoryMap.get(name) || 0) + Number(exp.amount));
        });

        const catData = Array.from(categoryMap.entries()).map(([name, value]) => ({
          name,
          value,
        }));
        setCategoryData(catData);
      }

      // Fetch monthly earnings vs expenses for last 6 months
      const sixMonthsAgo = new Date();
      sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

      const [earningsRes, expensesRes] = await Promise.all([
        supabase
          .from("earnings")
          .select("amount, date")
          .eq("user_id", user?.id)
          .gte("date", sixMonthsAgo.toISOString()),
        supabase
          .from("expenses")
          .select("amount, date")
          .eq("user_id", user?.id)
          .gte("date", sixMonthsAgo.toISOString()),
      ]);

      // Group by month
      const monthlyMap = new Map<string, { earnings: number; expenses: number }>();
      
      earningsRes.data?.forEach((e: any) => {
        const month = new Date(e.date).toLocaleDateString("en-US", { month: "short", year: "2-digit" });
        const current = monthlyMap.get(month) || { earnings: 0, expenses: 0 };
        current.earnings += Number(e.amount);
        monthlyMap.set(month, current);
      });

      expensesRes.data?.forEach((e: any) => {
        const month = new Date(e.date).toLocaleDateString("en-US", { month: "short", year: "2-digit" });
        const current = monthlyMap.get(month) || { earnings: 0, expenses: 0 };
        current.expenses += Number(e.amount);
        monthlyMap.set(month, current);
      });

      const monthData = Array.from(monthlyMap.entries())
        .map(([month, data]) => ({
          month,
          earnings: data.earnings,
          expenses: data.expenses,
        }))
        .sort((a, b) => {
          const [aMonth, aYear] = a.month.split(" ");
          const [bMonth, bYear] = b.month.split(" ");
          return new Date(`${aMonth} 1, 20${aYear}`).getTime() - new Date(`${bMonth} 1, 20${bYear}`).getTime();
        });

      setMonthlyData(monthData);
    } catch (error) {
      console.error("Error fetching reports:", error);
      toast.error("Failed to load reports");
    } finally {
      setLoading(false);
    }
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

        <h1 className="text-3xl sm:text-4xl md:text-5xl font-black uppercase">Reports</h1>

        {/* Category Breakdown */}
        <BrutalCard>
          <BrutalCardHeader>
            <BrutalCardTitle>Expense Breakdown by Category</BrutalCardTitle>
          </BrutalCardHeader>
          <BrutalCardContent>
            {categoryData.length === 0 ? (
              <p className="text-center text-muted-foreground font-bold py-8">No expense data available</p>
            ) : (
              <ResponsiveContainer width="100%" height={300} className="sm:h-[400px]">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={(entry) => `${entry.name}: ₹${entry.value.toFixed(0)}`}
                    outerRadius={window.innerWidth < 640 ? 80 : 120}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="#000" strokeWidth={3} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => `₹${value.toFixed(2)}`} contentStyle={{ border: "3px solid #000", fontWeight: "bold" }} />
                  <Legend wrapperStyle={{ fontWeight: "bold" }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </BrutalCardContent>
        </BrutalCard>

        {/* Monthly Earnings vs Expenses */}
        <BrutalCard>
          <BrutalCardHeader>
            <BrutalCardTitle>Earnings vs Expenses (Last 6 Months)</BrutalCardTitle>
          </BrutalCardHeader>
          <BrutalCardContent>
            {monthlyData.length === 0 ? (
              <p className="text-center text-muted-foreground font-bold py-8">No data available</p>
            ) : (
              <ResponsiveContainer width="100%" height={300} className="sm:h-[400px]">
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#000" />
                  <XAxis dataKey="month" style={{ fontWeight: "bold", fontSize: window.innerWidth < 640 ? '10px' : '12px' }} />
                  <YAxis style={{ fontWeight: "bold", fontSize: window.innerWidth < 640 ? '10px' : '12px' }} />
                  <Tooltip formatter={(value: number) => `₹${value.toFixed(2)}`} contentStyle={{ border: "3px solid #000", fontWeight: "bold" }} />
                  <Legend wrapperStyle={{ fontWeight: "bold" }} />
                  <Bar dataKey="earnings" fill="#2BBBA4" stroke="#000" strokeWidth={3} name="Earnings" />
                  <Bar dataKey="expenses" fill="#FF6B9D" stroke="#000" strokeWidth={3} name="Expenses" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </BrutalCardContent>
        </BrutalCard>
      </div>
    </div>
  );
};

export default Reports;