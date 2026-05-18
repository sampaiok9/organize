import { type NextRequest, NextResponse } from "next/server"
import { createRivoxBrokerClient } from "@/lib/brokerClient"
import { createClient } from "@/lib/supabase/server"

export async function GET(request: NextRequest) {
  try {
    const apiToken = request.headers.get("api-token")
    const userId = request.headers.get("x-user-id") || undefined

    if (!apiToken) {
      return NextResponse.json({ error: "API token required" }, { status: 401 })
    }

    const client = createRivoxBrokerClient(apiToken, userId)

    const userData = await client.getProfile()

    // Fetch asset restrictions from new independent table if email is available
    let assetRestrictions = null
    if (userData?.email) {
      try {
        const supabase = await createClient()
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
          console.log("[v0] Asset restrictions found for:", userData.email, assetRestrictions)
        } else {
          // No restrictions found - return null to indicate unrestricted user
          console.log("[v0] No asset restrictions found for:", userData.email, "- user is unrestricted")
          assetRestrictions = null
        }
      } catch (err) {
        console.error("[v0] Error loading asset restrictions:", err)
        // On error, return null to be safe
        assetRestrictions = null
      }
    }

    return NextResponse.json(
      {
        ...userData,
        assetRestrictions,
      },
      {
        headers: {
          'Cache-Control': 'private, max-age=60, stale-while-revalidate=120'
        }
      }
    )
  } catch (error) {
    console.error("User data API error:", error)

    if (error instanceof Error && error.message.includes("401")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }
    if (error instanceof Error && error.message.includes("403")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
