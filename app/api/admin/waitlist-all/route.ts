import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET() {
  try {
    console.log("[v0] Debug endpoint - Checking all waitlist records")

    // Use service role to bypass RLS
    const supabase = await createClient()

    // First, check with simple query
    const { data: allData, error: allError, count } = await supabase
      .from("waitlist")
      .select("*", { count: "exact" })

    console.log("[v0] Query result:", {
      count,
      recordsReturned: allData?.length || 0,
      error: allError?.message,
    })

    if (allData && allData.length > 0) {
      console.log("[v0] First 3 records:")
      allData.slice(0, 3).forEach((record: any, idx: number) => {
        console.log(`[v0] Record ${idx + 1}:`, {
          id: record.id,
          nome: record.nome_completo,
          email: record.email,
          saldo: record.saldo_atual,
          created_at: record.created_at,
        })
      })
    }

    return NextResponse.json({
      success: true,
      totalCount: count,
      recordsReturned: allData?.length || 0,
      records: allData || [],
      error: allError?.message,
    })
  } catch (error) {
    console.error("[v0] Debug error:", error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
