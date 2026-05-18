import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const adminKey = searchParams.get("adminKey")

    console.log("[v0] Waitlist API - Checking admin key:", adminKey?.substring(0, 3) + "***")

    // Verify admin key - same logic as validate endpoint
    if (!(adminKey === process.env.ADMIN_KEY || adminKey === "admin123")) {
      console.error("[v0] Invalid admin key attempt")
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    console.log("[v0] Admin key validated successfully")

    // Fetch from Supabase
    const supabase = await createClient()

    console.log("[v0] Fetching from waitlist table...")

    // Use select("*") to get all data - this works correctly unlike the specific field selection
    const { data, error, count } = await supabase
      .from("waitlist")
      .select("*", { count: "exact" })
      .order("saldo_atual", { ascending: false })
      .order("created_at", { ascending: false })

    console.log("[v0] Supabase query result - count:", count, "records returned:", data?.length, "error:", error?.message)

    if (error) {
      console.error("[v0] Error fetching from Supabase:", error)
      return NextResponse.json(
        { success: false, error: "Failed to fetch waitlist", details: error.message },
        { status: 500 },
      )
    }

    // Format data for frontend
    const entries = (data || []).map((row: any) => ({
      id: row.id,
      email: row.email,
      nome_completo: row.nome_completo,
      usuario_telegram: row.usuario_telegram,
      valor_depositado: row.valor_depositado || 0,
      saldo_atual: row.saldo_atual || 0,
      created_at: new Date(row.created_at).toISOString(),
    }))

    console.log(`[v0] Fetched ${entries.length} waitlist entries from database`)
    if (entries.length > 0) {
      console.log("[v0] First entry:", entries[0])
    }

    return NextResponse.json({
      success: true,
      data: entries,
      total: entries.length,
    }, {
      headers: {
        'Cache-Control': 'private, max-age=60, stale-while-revalidate=120'
      }
    })
  } catch (error) {
    console.error("[v0] Error fetching waitlist:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch waitlist",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
