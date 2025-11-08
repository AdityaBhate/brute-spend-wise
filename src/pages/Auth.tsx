import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BrutalCard, BrutalCardContent, BrutalCardDescription, BrutalCardHeader, BrutalCardTitle } from "@/components/ui/brutal-card";
import { useAuth } from "@/lib/auth";
import { toast } from "sonner";
import { Wallet } from "lucide-react";

const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { signIn, signUp } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isLogin) {
        const { error } = await signIn(email, password);
        if (error) throw error;
        toast.success("Welcome back!");
        navigate("/dashboard");
      } else {
        const { error } = await signUp(email, password);
        if (error) throw error;
        toast.success("Account created! Please sign in.");
        setIsLogin(true);
      }
    } catch (error: any) {
      toast.error(error.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <BrutalCard className="w-full max-w-md p-8">
        <BrutalCardHeader className="text-center space-y-4 pb-8">
          <div className="flex justify-center">
            <div className="brutal-border brutal-shadow-sm p-4 bg-primary">
              <Wallet className="w-12 h-12" />
            </div>
          </div>
          <BrutalCardTitle className="text-4xl">
            {isLogin ? "SIGN IN" : "SIGN UP"}
          </BrutalCardTitle>
          <BrutalCardDescription className="text-base">
            Track your expenses like a boss
          </BrutalCardDescription>
        </BrutalCardHeader>
        
        <BrutalCardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-lg font-bold uppercase">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="brutal-border h-12 text-lg font-bold"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="password" className="text-lg font-bold uppercase">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="brutal-border h-12 text-lg font-bold"
                minLength={6}
              />
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full brutal-border brutal-shadow h-14 text-lg font-black uppercase hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-brutal-sm transition-all"
            >
              {loading ? "Loading..." : isLogin ? "Sign In" : "Sign Up"}
            </Button>

            <div className="text-center">
              <button
                type="button"
                onClick={() => setIsLogin(!isLogin)}
                className="text-sm font-bold underline hover:no-underline"
              >
                {isLogin ? "Need an account? Sign Up" : "Have an account? Sign In"}
              </button>
            </div>
          </form>
        </BrutalCardContent>
      </BrutalCard>
    </div>
  );
};

export default Auth;
