import { type NextRequest, NextResponse } from "next/server"
import { clearLive } from "@/lib/live-streaming"

export async function POST(request: NextRequest) {
  try {
    const adminKey = request.headers.get("x-admin-key")
    if (!adminKey || adminKey !== process.env.ADMIN_KEY) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    clearLive()
    console.log("[LIVE] Admin cleared live state")

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[LIVE] Admin clear endpoint error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
