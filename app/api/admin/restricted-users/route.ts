import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET() {
  try {
    console.log('[v0] Fetching all users with asset restrictions from independent table')

    const supabase = await createClient()

    // Fetch all users from new independent restrictions table
    const { data, error } = await supabase
      .from('user_asset_restrictions')
      .select('email, otc_enabled, forex_enabled, crypto_enabled, created_at, updated_at')
      .order('updated_at', { ascending: false })

    if (error) {
      console.error('[v0] Error fetching restricted users:', error)
      return NextResponse.json(
        { error: 'Failed to fetch users' },
        { status: 500 }
      )
    }

    console.log(`[v0] Found ${data?.length || 0} users with asset restrictions`)

    // Format the response
    const users = data?.map(user => ({
      email: user.email,
      otc_enabled: user.otc_enabled,
      forex_enabled: user.forex_enabled,
      crypto_enabled: user.crypto_enabled,
      created_at: user.created_at,
      updated_at: user.updated_at,
    })) || []

    return NextResponse.json({
      total: users.length,
      users,
    }, {
      headers: {
        'Cache-Control': 'private, max-age=60, stale-while-revalidate=120'
      }
    })
  } catch (error) {
    console.error('[v0] Error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
