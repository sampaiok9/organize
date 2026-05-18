import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

async function logAudit(
  supabase: any,
  email: string,
  action: string,
  changes: Record<string, any>,
  adminEmail?: string
) {
  try {
    await supabase.from('user_asset_restrictions_audit').insert({
      email,
      new_restrictions: changes.current,
      old_restrictions: changes.previous,
      changed_by: adminEmail || 'system',
      change_reason: `${action} - Fields changed: ${changes.fields_changed?.join(', ') || 'N/A'}`,
    })
    console.log('[v0] Audit log recorded for:', email, action)
  } catch (error) {
    console.error('[v0] Failed to record audit log:', error)
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: { email: string } }
) {
  try {
    const email = decodeURIComponent(params.email)
    console.log('[v0] Fetching asset restrictions for:', email)

    const supabase = await createClient()

    const { data, error } = await supabase
      .from('user_asset_restrictions')
      .select('otc_enabled, forex_enabled, crypto_enabled')
      .eq('email', email)
      .maybeSingle()

    if (error) {
      console.error('[v0] Error fetching restrictions:', error)
      return NextResponse.json(
        { error: 'Error fetching restrictions' },
        { status: 500 }
      )
    }

    // Return default restrictions if user not found
    if (!data) {
      console.log('[v0] User not found in restrictions, returning defaults')
      return NextResponse.json({
        otc_enabled: true,
        forex_enabled: false,
        crypto_enabled: false,
      })
    }

    // Parse asset restrictions from individual columns
    const restrictions = {
      otc_enabled: data.otc_enabled ?? true,
      forex_enabled: data.forex_enabled ?? false,
      crypto_enabled: data.crypto_enabled ?? false,
    }

    return NextResponse.json(restrictions)
  } catch (error) {
    console.error('[v0] Error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { email: string } }
) {
  try {
    const email = decodeURIComponent(params.email)
    const body = await request.json()
    const adminEmail = request.headers.get('x-admin-email') || 'system'

    console.log('[v0] Updating asset restrictions for:', email, body)

    const supabase = await createClient()

    // First get current restrictions to track changes
    const { data: currentData } = await supabase
      .from('user_asset_restrictions')
      .select('otc_enabled, forex_enabled, crypto_enabled')
      .eq('email', email)
      .maybeSingle()

    const currentRestrictions = currentData ? {
      otc_enabled: currentData.otc_enabled ?? true,
      forex_enabled: currentData.forex_enabled ?? false,
      crypto_enabled: currentData.crypto_enabled ?? false,
    } : {
      otc_enabled: true,
      forex_enabled: false,
      crypto_enabled: false,
    }

    const newRestrictions = {
      otc_enabled: body.otc_enabled ?? true,
      forex_enabled: body.forex_enabled ?? false,
      crypto_enabled: body.crypto_enabled ?? false,
    }

    // First, ensure user exists in new independent table
    if (!currentData) {
      console.log('[v0] User not in restrictions table, creating entry for:', email)
      
      await supabase
        .from('user_asset_restrictions')
        .insert({ 
          email, 
          otc_enabled: newRestrictions.otc_enabled,
          forex_enabled: newRestrictions.forex_enabled,
          crypto_enabled: newRestrictions.crypto_enabled,
        })
    } else {
      // Update restrictions in independent table
      await supabase
        .from('user_asset_restrictions')
        .update({
          otc_enabled: newRestrictions.otc_enabled,
          forex_enabled: newRestrictions.forex_enabled,
          crypto_enabled: newRestrictions.crypto_enabled,
          updated_at: new Date().toISOString(),
        })
        .eq('email', email)
    }

    // Fetch updated data
    const { data } = await supabase
      .from('user_asset_restrictions')
      .select('otc_enabled, forex_enabled, crypto_enabled')
      .eq('email', email)
      .maybeSingle()

    const updatedRestrictions = data ? {
      otc_enabled: data.otc_enabled ?? true,
      forex_enabled: data.forex_enabled ?? false,
      crypto_enabled: data.crypto_enabled ?? false,
    } : newRestrictions

    // Log the changes
    const changes = {
      previous: currentRestrictions,
      current: updatedRestrictions,
      fields_changed: Object.keys(newRestrictions).filter(
        (key) => currentRestrictions[key as keyof typeof currentRestrictions] !== newRestrictions[key as keyof typeof newRestrictions]
      ),
    }

    await logAudit(supabase, email, 'RESTRICTION_UPDATED', changes, adminEmail)

    console.log('[v0] Asset restrictions updated successfully')
    return NextResponse.json(updatedRestrictions)
  } catch (error) {
    console.error('[v0] Error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { email: string } }
) {
  try {
    const email = decodeURIComponent(params.email)
    const adminEmail = request.headers.get('x-admin-email') || 'system'

    console.log('[v0] Deleting asset restrictions for:', email)

    const supabase = await createClient()

    // Get current restrictions before deletion for audit log
    const { data: currentData } = await supabase
      .from('user_asset_restrictions')
      .select('otc_enabled, forex_enabled, crypto_enabled')
      .eq('email', email)
      .maybeSingle()

    if (!currentData) {
      console.log('[v0] User not found in restrictions table')
      return NextResponse.json(
        { error: 'User not found in restrictions' },
        { status: 404 }
      )
    }

    const currentRestrictions = {
      otc_enabled: currentData.otc_enabled ?? true,
      forex_enabled: currentData.forex_enabled ?? false,
      crypto_enabled: currentData.crypto_enabled ?? false,
    }

    // Delete the user's restrictions
    const { error } = await supabase
      .from('user_asset_restrictions')
      .delete()
      .eq('email', email)

    if (error) {
      console.error('[v0] Error deleting restrictions:', error)
      return NextResponse.json(
        { error: 'Failed to delete restrictions' },
        { status: 500 }
      )
    }

    // Log the deletion
    await logAudit(supabase, email, 'RESTRICTION_DELETED', {
      previous: currentRestrictions,
      current: null,
      fields_changed: ['otc_enabled', 'forex_enabled', 'crypto_enabled']
    }, adminEmail)

    console.log('[v0] Asset restrictions deleted successfully for:', email)
    return NextResponse.json({ success: true, message: 'Restrictions deleted' })
  } catch (error) {
    console.error('[v0] Error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
