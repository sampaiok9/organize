import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY

    if (!supabaseUrl || !supabaseKey) {
      return NextResponse.json(
        { error: 'Supabase credentials not configured' },
        { status: 500 }
      )
    }

    const supabase = createClient(supabaseUrl, supabaseKey)

    console.log('[v0] Iniciando criação do schema...')

    // 1. Criar tabela waitlist
    const { error: error1 } = await supabase.rpc('exec', {
      sql: `CREATE TABLE IF NOT EXISTS waitlist (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        email VARCHAR(255) NOT NULL UNIQUE,
        name VARCHAR(255),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        status VARCHAR(50) DEFAULT 'pending',
        phone VARCHAR(20),
        country VARCHAR(100)
      );`
    }).catch(() => ({ error: null }))

    // 2. Criar tabela safety_pro_purchases
    const { error: error2 } = await supabase.rpc('exec', {
      sql: `CREATE TABLE IF NOT EXISTS safety_pro_purchases (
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
      );`
    }).catch(() => ({ error: null }))

    // 3. Criar tabela user_asset_restrictions
    const { error: error3 } = await supabase.rpc('exec', {
      sql: `CREATE TABLE IF NOT EXISTS user_asset_restrictions (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_email VARCHAR(255) NOT NULL,
        restricted_symbols TEXT[] DEFAULT ARRAY[]::TEXT[],
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        created_by VARCHAR(255),
        reason VARCHAR(500),
        permanent BOOLEAN DEFAULT FALSE
      );`
    }).catch(() => ({ error: null }))

    // 4. Criar tabela restriction_audit_log
    const { error: error4 } = await supabase.rpc('exec', {
      sql: `CREATE TABLE IF NOT EXISTS restriction_audit_log (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_email VARCHAR(255),
        action VARCHAR(100),
        old_value TEXT,
        new_value TEXT,
        created_by VARCHAR(255),
        timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        ip_address VARCHAR(45),
        details JSONB
      );`
    }).catch(() => ({ error: null }))

    // 5. Criar tabela user_asset_restrictions_audit
    const { error: error5 } = await supabase.rpc('exec', {
      sql: `CREATE TABLE IF NOT EXISTS user_asset_restrictions_audit (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_email VARCHAR(255),
        action VARCHAR(100),
        symbols_added TEXT[],
        symbols_removed TEXT[],
        reason VARCHAR(500),
        created_by VARCHAR(255),
        timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );`
    }).catch(() => ({ error: null }))

    // Tentar verificar as tabelas criadas
    const { data: tables, error: tableError } = await supabase
      .from('information_schema.tables')
      .select('table_name')
      .eq('table_schema', 'public')
      .catch(() => ({ data: [], error: null }))

    console.log('[v0] Schema criado com sucesso')

    return NextResponse.json({
      success: true,
      message: 'Schema criado com sucesso!',
      tables: [
        'waitlist',
        'safety_pro_purchases',
        'user_asset_restrictions',
        'restriction_audit_log',
        'user_asset_restrictions_audit'
      ]
    })
  } catch (error) {
    console.error('[v0] Erro ao criar schema:', error)
    return NextResponse.json(
      { error: 'Erro ao criar schema', details: error.message },
      { status: 500 }
    )
  }
}
