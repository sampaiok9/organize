import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET() {
  try {
    const supabase = await createClient()

    // Get total count
    const { count: totalCount, error: countError } = await supabase
      .from("waitlist")
      .select("*", { count: "exact", head: true })

    console.log("[v0] DEBUG - Total waitlist records:", totalCount)

    // Get all data without filters
    const { data: allData, error: dataError } = await supabase
      .from("waitlist")
      .select("*")

    console.log("[v0] DEBUG - Query error:", dataError)
    console.log("[v0] DEBUG - Number of records retrieved:", allData?.length)
    if (allData && allData.length > 0) {
      console.log("[v0] DEBUG - First record:", JSON.stringify(allData[0], null, 2))
    }

    return NextResponse.json({
      totalCount,
      recordsRetrieved: allData?.length || 0,
      firstRecord: allData?.[0],
      error: dataError?.message || null,
    })
  } catch (error) {
    console.error("[v0] DEBUG error:", error)
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unknown error" }, { status: 500 })
  }
}
