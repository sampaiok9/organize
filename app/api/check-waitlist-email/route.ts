import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function POST(request: Request) {
  try {
    const { email } = await request.json()

    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 })
    }

    console.log("[v0] Checking if email exists in waitlist:", email)

    const supabase = await createClient()

    // Check if email already exists in waitlist table
    const { data, error } = await supabase
      .from("waitlist")
      .select("id, email")
      .eq("email", email)
      .single()

    if (error && error.code !== "PGRST116") {
      // PGRST116 is "no rows found" - that's expected
      console.error("[v0] Error checking email:", error)
      return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    }

    // If data exists, email is already registered
    const exists = !!data
    console.log("[v0] Email exists in waitlist:", exists)

    return NextResponse.json({ success: true, exists })
  } catch (error) {
    console.error("[v0] Error checking waitlist email:", error)
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Failed to check email" },
      { status: 500 },
    )
  }
}
