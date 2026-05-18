import { type NextRequest, NextResponse } from "next/server"
import { cookies } from "next/headers"
import { createRivoxBrokerClient } from "@/lib/brokerClient"
import { createClient } from "@/lib/supabase/server"

/**
 * Batch endpoint that combines multiple user profile requests into a single call
 * Reduces 4 sequential requests to 1:
 * - userData (profile + asset restrictions)
 * - wallets
 * - vipStatus
 * - safetyProStatus
 */
export async function GET(request: NextRequest) {
  try {
    const apiToken = request.headers.get("api-token")
    const userId = request.headers.get("x-user-id") || undefined
    const cookieStore = await cookies()
    const userEmail = cookieStore.get("user_email")?.value?.toLowerCase()

    if (!apiToken) {
      return NextResponse.json(
        { error: "API token required" },
        { status: 401 }
      )
    }

    // Create clients
    const rivoxClient = createRivoxBrokerClient(apiToken, userId)
    const supabase = await createClient()

    // Fetch all data in parallel to minimize latency
    const [userDataResult, walletsResult, safetyProResult] = await Promise.allSettled([
      // 1. Fetch user profile + asset restrictions
      (async () => {
        const userData = await rivoxClient.getProfile()
        let assetRestrictions = null

        if (userData?.email) {
          try {
            const { data } = await supabase
              .from('user_asset_restrictions')
              .select('otc_enabled, forex_enabled, crypto_enabled')
              .eq('email', userData.email)
              .maybeSingle()

            if (data) {
              assetRestrictions = {
                otc_enabled: data.otc_enabled ?? true,
                forex_enabled: data.forex_enabled ?? false,
                crypto_enabled: data.crypto_enabled ?? false,
              }
            }
          } catch (err) {
            // Continue without restrictions on error
          }
        }

        return {
          ...userData,
          assetRestrictions,
        }
      })(),

      // 2. Fetch wallets
      (async () => {
        return await rivoxClient.getWallets()
      })(),

      // 3. Fetch Safety Pro status
      (async () => {
        const email = userEmail
        if (!email) {
          return { hasSafetyPro: false }
        }

        const { data, error } = await supabase
          .from("safety_pro_purchases")
          .select("*")
          .eq("email", email)
          .eq("status", "active")
          .limit(1)

        if (error) {
          return { hasSafetyPro: false }
        }

        const hasSafetyPro = data && data.length > 0
        return {
          hasSafetyPro,
          purchaseData: hasSafetyPro
            ? {
                purchasedAt: data[0].purchased_at,
                productName: data[0].product_name,
              }
            : null,
        }
      })(),
    ])

    // Process results
    const userData = userDataResult.status === 'fulfilled' ? userDataResult.value : { email: undefined }
    const wallets = walletsResult.status === 'fulfilled' ? walletsResult.value : []
    const safetyProData = safetyProResult.status === 'fulfilled' ? safetyProResult.value : { hasSafetyPro: false }

    // Calculate VIP status
    const totalBalance = wallets.reduce((sum, wallet) => sum + wallet.balance, 0)
    const VIP_MINIMUM_BALANCE = 300
    const isVip = totalBalance >= VIP_MINIMUM_BALANCE

    return NextResponse.json(
      {
        userData,
        wallets,
        vipStatus: {
          isVip,
          balance: totalBalance,
          minimumRequired: VIP_MINIMUM_BALANCE,
        },
        safetyPro: safetyProData,
      },
      {
        headers: {
          'Cache-Control': 'private, max-age=60, stale-while-revalidate=120',
        },
      }
    )
  } catch (error) {
    console.error("User profile batch API error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
