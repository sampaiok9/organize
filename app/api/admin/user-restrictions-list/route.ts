import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing Supabase environment variables')
}

const supabase = createClient(supabaseUrl, supabaseKey)

export async function GET(request: Request) {
  try {
    // Fetch all users with restrictions
    const { data, error } = await supabase
      .from('waitlist')
      .select('id, email, nome_completo, asset_restrictions, created_at, updated_at')
      .not('asset_restrictions', 'is', null)
      .order('updated_at', { ascending: false })

    if (error) {
      console.error('[v0] Supabase error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Transform data to include restrictions
    const users = data.map((user) => ({
      id: user.id,
      email: user.email,
      nome_completo: user.nome_completo || '',
      otc_enabled: user.asset_restrictions?.otc_enabled ?? true,
      forex_enabled: user.asset_restrictions?.forex_enabled ?? false,
      crypto_enabled: user.asset_restrictions?.crypto_enabled ?? false,
      created_at: user.created_at,
      updated_at: user.updated_at,
    }))

    console.log('[v0] Fetched user restrictions:', users.length)
    return NextResponse.json(users)
  } catch (error) {
    console.error('[v0] Error in user-restrictions-list:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    )
  }
}
