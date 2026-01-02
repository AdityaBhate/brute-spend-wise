import { Link, useLocation } from "react-router-dom";
import { Home, List, PieChart, HandCoins, Repeat, PiggyBank, Target, Menu, ClipboardList } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useState } from "react";

const navItems = [
  { to: "/dashboard", icon: Home, label: "Dashboard" },
  { to: "/expenses", icon: List, label: "Expenses" },
  { to: "/payment-todos", icon: ClipboardList, label: "Payment Todos" },
  { to: "/reports", icon: PieChart, label: "Reports" },
  { to: "/lending", icon: HandCoins, label: "Lending" },
  { to: "/recurring", icon: Repeat, label: "Recurring" },
  { to: "/savings", icon: PiggyBank, label: "Savings" },
  { to: "/budgets", icon: Target, label: "Budgets" },
];

export const Navigation = () => {
  const location = useLocation();
  const [open, setOpen] = useState(false);

  const NavLinks = () => (
    <>
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = location.pathname === item.to;
        return (
          <Link
            key={item.to}
            to={item.to}
            onClick={() => setOpen(false)}
            className={`
              flex items-center gap-3 px-4 py-3 brutal-border brutal-shadow-sm font-black uppercase transition-all
              hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none
              ${isActive ? "bg-primary text-primary-foreground" : "bg-background"}
            `}
          >
            <Icon className="w-5 h-5" />
            <span className="hidden sm:inline">{item.label}</span>
          </Link>
        );
      })}
    </>
  );

  return (
    <>
      {/* Desktop Navigation */}
      <nav className="hidden md:flex flex-wrap gap-3 mb-6">
        <NavLinks />
      </nav>

      {/* Mobile Navigation */}
      <div className="md:hidden mb-6">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button className="brutal-border brutal-shadow font-black">
              <Menu className="w-5 h-5 mr-2" />
              MENU
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="brutal-border w-64">
            <div className="flex flex-col gap-3 mt-8">
              <NavLinks />
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </>
  );
};