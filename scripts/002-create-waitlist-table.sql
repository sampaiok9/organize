-- Create waitlist table for alavancagem form
CREATE TABLE IF NOT EXISTS public.waitlist (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome_completo TEXT NOT NULL,
  usuario_telegram TEXT NOT NULL,
  email TEXT NOT NULL,
  valor_depositado NUMERIC(10, 2) DEFAULT 0,
  saldo_atual NUMERIC(10, 2) DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.waitlist ENABLE ROW LEVEL SECURITY;

-- Create policies for admin access
CREATE POLICY "Allow all users to read waitlist" ON public.waitlist
  FOR SELECT USING (true);

CREATE POLICY "Allow service role to insert" ON public.waitlist
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow service role to update" ON public.waitlist
  FOR UPDATE USING (true);

CREATE POLICY "Allow service role to delete" ON public.waitlist
  FOR DELETE USING (true);

-- Create index for faster queries
CREATE INDEX idx_waitlist_saldo ON public.waitlist(saldo_atual DESC);
CREATE INDEX idx_waitlist_created ON public.waitlist(created_at DESC);
