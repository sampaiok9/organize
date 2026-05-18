-- Tabela para armazenar compras do Safety Pro via PerfectPay
CREATE TABLE IF NOT EXISTS safety_pro_purchases (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  customer_name TEXT,
  transaction_id TEXT,
  product_name TEXT DEFAULT 'Safety Pro',
  amount DECIMAL(10, 2),
  status TEXT DEFAULT 'active', -- active, refunded, cancelled
  purchased_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  perfectpay_data JSONB -- dados completos do webhook para referência
);

-- Índice para busca rápida por email
CREATE INDEX IF NOT EXISTS idx_safety_pro_email ON safety_pro_purchases(email);

-- Índice para busca por status
CREATE INDEX IF NOT EXISTS idx_safety_pro_status ON safety_pro_purchases(status);

-- Habilitar RLS
ALTER TABLE safety_pro_purchases ENABLE ROW LEVEL SECURITY;

-- Política para permitir leitura pública (verificação de status)
CREATE POLICY "safety_pro_select_all" ON safety_pro_purchases
  FOR SELECT USING (true);

-- Política para permitir inserção via API (webhook)
CREATE POLICY "safety_pro_insert_all" ON safety_pro_purchases
  FOR INSERT WITH CHECK (true);

-- Política para permitir atualização via API (reembolsos)
CREATE POLICY "safety_pro_update_all" ON safety_pro_purchases
  FOR UPDATE USING (true);

-- Função para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION update_safety_pro_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger para atualizar updated_at
DROP TRIGGER IF EXISTS safety_pro_updated_at ON safety_pro_purchases;
CREATE TRIGGER safety_pro_updated_at
  BEFORE UPDATE ON safety_pro_purchases
  FOR EACH ROW
  EXECUTE FUNCTION update_safety_pro_updated_at();
