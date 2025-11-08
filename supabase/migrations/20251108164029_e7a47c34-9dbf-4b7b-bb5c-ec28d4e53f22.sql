-- Create lending table for tracking money lent to others
CREATE TABLE public.lending (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  borrower_name TEXT NOT NULL,
  amount NUMERIC NOT NULL,
  amount_repaid NUMERIC NOT NULL DEFAULT 0,
  description TEXT,
  lent_date DATE NOT NULL DEFAULT CURRENT_DATE,
  due_date DATE,
  is_fully_repaid BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.lending ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view own lending records"
ON public.lending FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create own lending records"
ON public.lending FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own lending records"
ON public.lending FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own lending records"
ON public.lending FOR DELETE
USING (auth.uid() = user_id);

-- Create recurring expenses table
CREATE TABLE public.recurring_expenses (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  name TEXT NOT NULL,
  amount NUMERIC NOT NULL,
  category_id UUID,
  frequency TEXT NOT NULL, -- 'monthly', 'weekly', 'yearly'
  start_date DATE NOT NULL,
  end_date DATE,
  next_due_date DATE NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  payment_method TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.recurring_expenses ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view own recurring expenses"
ON public.recurring_expenses FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create own recurring expenses"
ON public.recurring_expenses FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own recurring expenses"
ON public.recurring_expenses FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own recurring expenses"
ON public.recurring_expenses FOR DELETE
USING (auth.uid() = user_id);

-- Create savings table
CREATE TABLE public.savings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  goal_name TEXT NOT NULL,
  target_amount NUMERIC NOT NULL,
  current_amount NUMERIC NOT NULL DEFAULT 0,
  deadline DATE,
  description TEXT,
  is_completed BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.savings ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view own savings"
ON public.savings FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create own savings"
ON public.savings FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own savings"
ON public.savings FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own savings"
ON public.savings FOR DELETE
USING (auth.uid() = user_id);

-- Add trigger for updated_at on lending
CREATE TRIGGER update_lending_updated_at
BEFORE UPDATE ON public.lending
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Add trigger for updated_at on savings
CREATE TRIGGER update_savings_updated_at
BEFORE UPDATE ON public.savings
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();