import { type NextRequest, NextResponse } from "next/server"

/**
 * Logout endpoint
 * Clears authentication cookies
 */
export async function POST(request: NextRequest) {
  try {
    console.log("[v0] Logging out user")

    const response = NextResponse.json({ success: true })

    // Clear authentication cookies
    response.cookies.delete("rvx_at")
    response.cookies.delete("rvx_rt")

    return response
  } catch (error) {
    console.error("[v0] Logout error:", error)
    return NextResponse.json({ error: "Logout failed" }, { status: 500 })
  }
}
