import { type NextRequest, NextResponse } from "next/server"
import { RivoxBrokerClient } from "@/lib/brokerClient"

export async function POST(request: NextRequest) {
  try {
    const { token } = await request.json()

    if (!token) {
      return NextResponse.json({ error: "Token is required" }, { status: 400 })
    }

    console.log("[v0] Server-side token validation for token:", token.substring(0, 10) + "...")

    const userData = await RivoxBrokerClient.validateToken(token)

    console.log("[v0] Token validation successful with new API")
    return NextResponse.json({ success: true, data: userData, valid: true })
  } catch (error) {
    console.error("[v0] Server error validating token:", error)

    // Handle specific error cases
    if (error instanceof Error) {
      if (error.message.includes("401")) {
        return NextResponse.json({ error: "Invalid or expired token", valid: false }, { status: 401 })
      }
      if (error.message.includes("403")) {
        return NextResponse.json({ error: "Access forbidden", valid: false }, { status: 403 })
      }
    }

    return NextResponse.json(
      { error: `Server error: ${error instanceof Error ? error.message : "Unknown error"}`, valid: false },
      { status: 500 },
    )
  }
}
