import { type NextRequest, NextResponse } from "next/server"
import { RivoxBrokerClient } from "@/lib/brokerClient"

/**
 * Refresh token endpoint for Rivox API
 * Uses refresh_token from cookies to get a new access_token
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { refresh_token } = body

    if (!refresh_token) {
      console.log("[v0] Refresh token not provided in request body")
      return NextResponse.json({ error: "Refresh token not found", code: "MISSING_TOKEN" }, { status: 401 })
    }

    console.log("[v0] Attempting to refresh access token...")

    // Call Rivox refresh endpoint
    const refreshResponse = await RivoxBrokerClient.refresh(refresh_token)

    console.log("[v0] Token refresh successful, new token received")

    const response = NextResponse.json({
      success: true,
      access_token: refreshResponse.access_token,
      refresh_token: refreshResponse.refresh_token,
      expires_in: refreshResponse.expires_in || 3600, // Default to 1 hour if not provided
    })

    return response
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error"
    console.error("[v0] Token refresh error:", errorMessage)

    // Check for specific error types
    if (error instanceof Error) {
      if (error.message.includes("401") || error.message.includes("Invalid") || error.message.includes("expired")) {
        console.log("[v0] Refresh token is invalid or expired")
        return NextResponse.json({ 
          error: "Refresh token expired or invalid. Please login again.", 
          code: "TOKEN_EXPIRED" 
        }, { status: 401 })
      }
      
      if (error.message.includes("network") || error.message.includes("fetch")) {
        console.log("[v0] Network error during refresh")
        return NextResponse.json({ 
          error: "Network error during token refresh. Please try again.", 
          code: "NETWORK_ERROR" 
        }, { status: 503 })
      }
    }

    return NextResponse.json(
      { error: `Token refresh failed: ${errorMessage}`, code: "REFRESH_FAILED" },
      { status: 500 },
    )
  }
}
