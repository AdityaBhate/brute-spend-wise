-- Create payment_todos table for tracking pending payment tasks
CREATE TABLE public.payment_todos (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  description TEXT NOT NULL,
  amount NUMERIC NOT NULL,
  category_id UUID,
  payment_method TEXT NOT NULL,
  is_completed BOOLEAN NOT NULL DEFAULT false,
  due_date DATE,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  completed_at TIMESTAMP WITH TIME ZONE,
  CONSTRAINT fk_category FOREIGN KEY (category_id) REFERENCES public.categories(id) ON DELETE SET NULL
);

-- Enable RLS
ALTER TABLE public.payment_todos ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view own payment todos"
ON public.payment_todos FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create own payment todos"
ON public.payment_todos FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own payment todos"
ON public.payment_todos FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own payment todos"
ON public.payment_todos FOR DELETE
USING (auth.uid() = user_id);
