import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { BrutalCard, BrutalCardContent, BrutalCardDescription, BrutalCardHeader, BrutalCardTitle } from "@/components/ui/brutal-card";
import { ArrowRight, Wallet, TrendingUp, PieChart, Shield } from "lucide-react";

const Index = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      navigate("/dashboard");
    }
  }, [user, navigate]);

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="container mx-auto px-4 py-16 md:py-24">
        <div className="text-center space-y-8 max-w-4xl mx-auto">
          <div className="flex justify-center">
            <div className="brutal-border brutal-shadow-lg p-6 bg-primary">
              <Wallet className="w-16 h-16 md:w-24 md:h-24" />
            </div>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-black uppercase leading-tight">
            Track Expenses
            <br />
            <span className="text-primary">Like A Boss</span>
          </h1>
          
          <p className="text-xl md:text-2xl font-bold text-muted-foreground max-w-2xl mx-auto">
            A bold, beautiful expense tracker with envelope budgeting, category management, and powerful insights.
          </p>

          <div className="flex gap-4 justify-center flex-wrap">
            <Button
              onClick={() => navigate("/auth")}
              size="lg"
              className="brutal-border brutal-shadow-lg h-16 px-8 text-xl font-black uppercase hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-brutal transition-all"
            >
              Get Started
              <ArrowRight className="w-6 h-6 ml-2" />
            </Button>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <BrutalCard className="p-6 bg-primary">
            <div className="space-y-4">
              <TrendingUp className="w-12 h-12" />
              <h3 className="text-2xl font-black uppercase">Track Income</h3>
              <p className="font-bold text-primary-foreground/80">
                Monitor earnings from salary and other sources
              </p>
            </div>
          </BrutalCard>

          <BrutalCard className="p-6 bg-secondary">
            <div className="space-y-4">
              <Wallet className="w-12 h-12" />
              <h3 className="text-2xl font-black uppercase">Manage Expenses</h3>
              <p className="font-bold text-secondary-foreground/80">
                Categorize and tag every transaction
              </p>
            </div>
          </BrutalCard>

          <BrutalCard className="p-6 bg-accent">
            <div className="space-y-4">
              <PieChart className="w-12 h-12" />
              <h3 className="text-2xl font-black uppercase">Budget Smart</h3>
              <p className="font-bold text-accent-foreground/80">
                Envelope budgeting for better control
              </p>
            </div>
          </BrutalCard>

          <BrutalCard className="p-6 bg-card">
            <div className="space-y-4">
              <Shield className="w-12 h-12" />
              <h3 className="text-2xl font-black uppercase">Stay Secure</h3>
              <p className="font-bold text-card-foreground/80">
                Your data is protected and private
              </p>
            </div>
          </BrutalCard>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-16 mb-16">
        <BrutalCard className="p-12 bg-primary text-center">
          <BrutalCardHeader>
            <BrutalCardTitle className="text-4xl md:text-5xl">
              Ready to Take Control?
            </BrutalCardTitle>
            <BrutalCardDescription className="text-xl text-primary-foreground/80">
              Start tracking your expenses today
            </BrutalCardDescription>
          </BrutalCardHeader>
          <BrutalCardContent>
            <Button
              onClick={() => navigate("/auth")}
              size="lg"
              variant="secondary"
              className="brutal-border brutal-shadow-lg h-16 px-8 text-xl font-black uppercase hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-brutal transition-all"
            >
              Sign Up Now
              <ArrowRight className="w-6 h-6 ml-2" />
            </Button>
          </BrutalCardContent>
        </BrutalCard>
      </section>
    </div>
  );
};

export default Index;
