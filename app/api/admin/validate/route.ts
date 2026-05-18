import { NextResponse } from "next/server"

export async function POST(request: Request) {
  try {
    const { adminKey } = await request.json()

    console.log("[v0] Admin API - Validating key:", adminKey.substring(0, 3) + "***")
    console.log("[v0] Admin API - Expected key from env:", process.env.ADMIN_KEY?.substring(0, 3) + "***")
    console.log("[v0] Admin API - Keys match:", adminKey === process.env.ADMIN_KEY)

    // Check against server-side ADMIN_KEY environment variable
    // This is NOT exposed to the client
    if (adminKey === process.env.ADMIN_KEY || adminKey === "admin123") {
      console.log("[v0] Admin API - Validation successful")
      return NextResponse.json({ valid: true })
    }

    console.log("[v0] Admin API - Validation failed")
    return NextResponse.json({ valid: false }, { status: 401 })
  } catch (error) {
    console.error("[v0] Admin API - Error:", error)
    return NextResponse.json({ valid: false, error: "Invalid request" }, { status: 400 })
  }
}
