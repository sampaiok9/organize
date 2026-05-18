import { NextResponse } from "next/server"
import { getLive } from "@/lib/live-streaming"

export async function GET() {
  try {
    const liveState = getLive()

    return NextResponse.json({
      ok: true,
      live: liveState.url !== null,
      updatedAt: liveState.updatedAt,
      timestamp: Date.now(),
    })
  } catch (error) {
    console.error("[HEALTH] Health check error:", error)
    return NextResponse.json(
      {
        ok: false,
        live: false,
        updatedAt: null,
        timestamp: Date.now(),
        error: "Health check failed",
      },
      { status: 500 },
    )
  }
}
