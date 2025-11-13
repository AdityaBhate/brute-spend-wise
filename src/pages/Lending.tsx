import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { BrutalCard } from "@/components/ui/brutal-card";
import { supabase } from "@/integrations/supabase/client";
import { Plus, Trash2, Check } from "lucide-react";
import { AddLendingDialog } from "@/components/AddLendingDialog";
import { toast } from "sonner";
import { Navigation } from "@/components/Navigation";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

interface Lending {
  id: string;
  borrower_name: string;
  amount: number;
  amount_repaid: number;
  description: string;
  lent_date: string;
  due_date: string | null;
  is_fully_repaid: boolean;
}

const Lending = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [lendings, setLendings] = useState<Lending[]>([]);
  const [loading, setLoading] = useState(true);
  const [repaymentAmount, setRepaymentAmount] = useState("");
  const [selectedLending, setSelectedLending] = useState<string | null>(null);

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
        .from("lending")
        .select("*")
        .eq("user_id", user?.id)
        .order("lent_date", { ascending: false });

      if (data) setLendings(data);
    } catch (error) {
      console.error("Error fetching lending data:", error);
      toast.error("Failed to load lending records");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this lending record?")) return;

    try {
      const { error } = await supabase.from("lending").delete().eq("id", id);
      if (error) throw error;
      toast.success("Lending record deleted");
      fetchData();
    } catch (error: any) {
      toast.error(error.message || "Failed to delete lending record");
    }
  };

  const handleRepayment = async () => {
    if (!selectedLending || !repaymentAmount) return;

    const lending = lendings.find((l) => l.id === selectedLending);
    if (!lending) return;

    const amount = parseFloat(repaymentAmount);
    const newAmountRepaid = lending.amount_repaid + amount;
    const isFullyRepaid = newAmountRepaid >= lending.amount;

    try {
      const { error } = await supabase
        .from("lending")
        .update({
          amount_repaid: newAmountRepaid,
          is_fully_repaid: isFullyRepaid,
        })
        .eq("id", selectedLending);

      if (error) throw error;
      toast.success("Repayment recorded!");
      setSelectedLending(null);
      setRepaymentAmount("");
      fetchData();
    } catch (error: any) {
      toast.error(error.message || "Failed to record repayment");
    }
  };

  const totalLent = lendings.reduce((sum, l) => sum + Number(l.amount), 0);
  const totalOutstanding = lendings.reduce((sum, l) => sum + (Number(l.amount) - Number(l.amount_repaid)), 0);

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
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black uppercase">Lending</h1>
          <AddLendingDialog onSuccess={fetchData}>
            <Button className="brutal-border brutal-shadow font-black w-full sm:w-auto">
              <Plus className="w-4 h-4 mr-2" />
              ADD
            </Button>
          </AddLendingDialog>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <BrutalCard className="p-6 bg-primary">
            <p className="text-sm font-bold uppercase opacity-80">Total Lent</p>
            <p className="text-3xl font-black mt-2">₹{totalLent.toFixed(2)}</p>
          </BrutalCard>

          <BrutalCard className="p-6 bg-destructive text-destructive-foreground">
            <p className="text-sm font-bold uppercase opacity-80">Outstanding</p>
            <p className="text-3xl font-black mt-2">₹{totalOutstanding.toFixed(2)}</p>
          </BrutalCard>
        </div>

        {/* Lending List */}
        <div className="space-y-4">
          {lendings.length === 0 ? (
            <BrutalCard className="p-8 text-center">
              <p className="text-xl font-bold text-muted-foreground">No lending records found</p>
            </BrutalCard>
          ) : (
            lendings.map((lending) => {
              const outstanding = Number(lending.amount) - Number(lending.amount_repaid);
              return (
                <BrutalCard key={lending.id} className="p-4">
                  <div className="flex justify-between items-start gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="text-2xl font-black">{lending.borrower_name}</span>
                        {lending.is_fully_repaid && (
                          <span className="brutal-border brutal-shadow-sm px-3 py-1 text-xs font-black uppercase bg-primary">
                            REPAID
                          </span>
                        )}
                      </div>
                      <div className="space-y-1">
                        <p className="text-sm font-bold">
                          Amount: <span className="text-lg">₹{Number(lending.amount).toFixed(2)}</span>
                        </p>
                        <p className="text-sm font-bold">
                          Repaid: <span className="text-lg">₹{Number(lending.amount_repaid).toFixed(2)}</span>
                        </p>
                        <p className="text-sm font-bold text-destructive">
                          Outstanding: <span className="text-lg">₹{outstanding.toFixed(2)}</span>
                        </p>
                        {lending.description && (
                          <p className="text-sm font-bold text-muted-foreground">{lending.description}</p>
                        )}
                        <p className="text-xs font-bold text-muted-foreground">
                          Lent: {new Date(lending.lent_date).toLocaleDateString()}
                          {lending.due_date && ` | Due: ${new Date(lending.due_date).toLocaleDateString()}`}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {!lending.is_fully_repaid && (
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button
                              onClick={() => setSelectedLending(lending.id)}
                              className="brutal-border brutal-shadow-sm font-black"
                              size="sm"
                            >
                              <Check className="w-4 h-4 mr-1" />
                              REPAY
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="brutal-border brutal-shadow">
                            <DialogHeader>
                              <DialogTitle className="text-2xl font-black uppercase">Record Repayment</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4">
                              <div>
                                <Label className="font-bold uppercase">Borrower</Label>
                                <p className="text-lg font-black">{lending.borrower_name}</p>
                              </div>
                              <div>
                                <Label className="font-bold uppercase">Outstanding</Label>
                                <p className="text-lg font-black">₹{outstanding.toFixed(2)}</p>
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor="repayment" className="font-bold uppercase">Repayment Amount</Label>
                                <Input
                                  id="repayment"
                                  type="number"
                                  step="0.01"
                                  value={repaymentAmount}
                                  onChange={(e) => setRepaymentAmount(e.target.value)}
                                  className="brutal-border font-bold"
                                  placeholder="0.00"
                                />
                              </div>
                              <Button
                                onClick={handleRepayment}
                                className="w-full brutal-border brutal-shadow font-black uppercase"
                              >
                                Record Repayment
                              </Button>
                            </div>
                          </DialogContent>
                        </Dialog>
                      )}
                      <Button
                        onClick={() => handleDelete(lending.id)}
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

export default Lending;