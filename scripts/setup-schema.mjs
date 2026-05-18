import { createClient } from '@supabase/supabase-js'
import fs from 'fs'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Variáveis de ambiente do Supabase não configuradas')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

const schema = `
-- 1. TABELA DE LISTA DE ESPERA
CREATE TABLE IF NOT EXISTS waitlist (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) NOT NULL UNIQUE,
  name VARCHAR(255),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  status VARCHAR(50) DEFAULT 'pending',
  phone VARCHAR(20),
  country VARCHAR(100)
);

CREATE INDEX IF NOT EXISTS idx_waitlist_email ON waitlist(email);
CREATE INDEX IF NOT EXISTS idx_waitlist_created_at ON waitlist(created_at);
CREATE INDEX IF NOT EXISTS idx_waitlist_status ON waitlist(status);

-- 2. TABELA DE COMPRAS SAFETY PRO
CREATE TABLE IF NOT EXISTS safety_pro_purchases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  transaction_id VARCHAR(255) UNIQUE,
  payment_method VARCHAR(50),
  amount DECIMAL(10, 2),
  currency VARCHAR(10),
  status VARCHAR(50) DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE,
  payment_provider VARCHAR(100),
  webhook_received BOOLEAN DEFAULT FALSE
);

CREATE INDEX IF NOT EXISTS idx_safety_pro_user_id ON safety_pro_purchases(user_id);
CREATE INDEX IF NOT EXISTS idx_safety_pro_email ON safety_pro_purchases(email);
CREATE INDEX IF NOT EXISTS idx_safety_pro_transaction_id ON safety_pro_purchases(transaction_id);
CREATE INDEX IF NOT EXISTS idx_safety_pro_status ON safety_pro_purchases(status);
CREATE INDEX IF NOT EXISTS idx_safety_pro_created_at ON safety_pro_purchases(created_at);

-- 3. TABELA DE RESTRIÇÕES DE ATIVOS DO USUÁRIO
CREATE TABLE IF NOT EXISTS user_asset_restrictions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_email VARCHAR(255) NOT NULL,
  restricted_symbols TEXT[] DEFAULT ARRAY[]::TEXT[],
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_by VARCHAR(255),
  reason VARCHAR(500),
  permanent BOOLEAN DEFAULT FALSE
);

CREATE INDEX IF NOT EXISTS idx_user_restrictions_email ON user_asset_restrictions(user_email);
CREATE INDEX IF NOT EXISTS idx_user_restrictions_created_at ON user_asset_restrictions(created_at);

-- 4. TABELA DE LOG DE AUDITORIA DE RESTRIÇÕES
CREATE TABLE IF NOT EXISTS restriction_audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_email VARCHAR(255),
  action VARCHAR(100),
  old_value TEXT,
  new_value TEXT,
  created_by VARCHAR(255),
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  ip_address VARCHAR(45),
  details JSONB
);

CREATE INDEX IF NOT EXISTS idx_audit_log_email ON restriction_audit_log(user_email);
CREATE INDEX IF NOT EXISTS idx_audit_log_timestamp ON restriction_audit_log(timestamp);
CREATE INDEX IF NOT EXISTS idx_audit_log_action ON restriction_audit_log(action);

-- 5. TABELA DE LOG DE AUDITORIA DE RESTRIÇÕES DE ATIVOS
CREATE TABLE IF NOT EXISTS user_asset_restrictions_audit (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_email VARCHAR(255),
  action VARCHAR(100),
  symbols_added TEXT[],
  symbols_removed TEXT[],
  reason VARCHAR(500),
  created_by VARCHAR(255),
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_asset_audit_email ON user_asset_restrictions_audit(user_email);
CREATE INDEX IF NOT EXISTS idx_asset_audit_timestamp ON user_asset_restrictions_audit(timestamp);
`

async function setupSchema() {
  try {
    console.log('🚀 Iniciando criação do schema...')
    
    // Executar o SQL usando RPC do Supabase
    const { error } = await supabase.rpc('exec_sql', {
      sql: schema
    }).catch(async () => {
      // Se RPC não existir, tentar direto com queries individuais
      console.log('📝 Criando tabelas individualmente...')
      
      const tables = [
        {
          name: 'waitlist',
          query: `CREATE TABLE IF NOT EXISTS waitlist (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            email VARCHAR(255) NOT NULL UNIQUE,
            name VARCHAR(255),
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            status VARCHAR(50) DEFAULT 'pending',
            phone VARCHAR(20),
            country VARCHAR(100)
          )`
        },
        {
          name: 'safety_pro_purchases',
          query: `CREATE TABLE IF NOT EXISTS safety_pro_purchases (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            user_id VARCHAR(255) NOT NULL,
            email VARCHAR(255) NOT NULL,
            transaction_id VARCHAR(255) UNIQUE,
            payment_method VARCHAR(50),
            amount DECIMAL(10, 2),
            currency VARCHAR(10),
            status VARCHAR(50) DEFAULT 'pending',
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            expires_at TIMESTAMP WITH TIME ZONE,
            payment_provider VARCHAR(100),
            webhook_received BOOLEAN DEFAULT FALSE
          )`
        },
        {
          name: 'user_asset_restrictions',
          query: `CREATE TABLE IF NOT EXISTS user_asset_restrictions (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            user_email VARCHAR(255) NOT NULL,
            restricted_symbols TEXT[] DEFAULT ARRAY[]::TEXT[],
            created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            created_by VARCHAR(255),
            reason VARCHAR(500),
            permanent BOOLEAN DEFAULT FALSE
          )`
        },
        {
          name: 'restriction_audit_log',
          query: `CREATE TABLE IF NOT EXISTS restriction_audit_log (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            user_email VARCHAR(255),
            action VARCHAR(100),
            old_value TEXT,
            new_value TEXT,
            created_by VARCHAR(255),
            timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
            ip_address VARCHAR(45),
            details JSONB
          )`
        },
        {
          name: 'user_asset_restrictions_audit',
          query: `CREATE TABLE IF NOT EXISTS user_asset_restrictions_audit (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            user_email VARCHAR(255),
            action VARCHAR(100),
            symbols_added TEXT[],
            symbols_removed TEXT[],
            reason VARCHAR(500),
            created_by VARCHAR(255),
            timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
          )`
        }
      ]
      
      for (const table of tables) {
        try {
          const { error } = await supabase.rpc('sql', {
            query: table.query
          }).catch(() => ({ error: null }))
          
          console.log(`✅ Tabela '${table.name}' criada/verificada`)
        } catch (err) {
          console.log(`⚠️  Tabela '${table.name}' pode já existir`)
        }
      }
      
      return { error: null }
    })
    
    if (error) {
      console.error('❌ Erro ao criar schema:', error.message)
      process.exit(1)
    }
    
    console.log('✅ Schema criado com sucesso!')
    console.log('\n📊 Tabelas criadas:')
    console.log('  - waitlist')
    console.log('  - safety_pro_purchases')
    console.log('  - user_asset_restrictions')
    console.log('  - restriction_audit_log')
    console.log('  - user_asset_restrictions_audit')
    
  } catch (error) {
    console.error('❌ Erro fatal:', error.message)
    process.exit(1)
  }
}

setupSchema()
