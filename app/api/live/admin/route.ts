import { type NextRequest, NextResponse } from "next/server"
import { setLive } from "@/lib/live-streaming"

export async function POST(request: NextRequest) {
  try {
    const adminKey = request.headers.get("x-admin-key")
    if (!adminKey || adminKey !== process.env.ADMIN_KEY) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { url } = await request.json()

    if (!url || typeof url !== "string") {
      return NextResponse.json({ error: "URL is required" }, { status: 400 })
    }

    setLive(url, "admin")
    console.log(`[LIVE] Admin set live URL: ${url}`)

    return NextResponse.json({ success: true, url })
  } catch (error) {
    console.error("[LIVE] Admin endpoint error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
