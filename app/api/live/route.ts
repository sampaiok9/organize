import { NextResponse } from "next/server"
import { getLive } from "@/lib/live-streaming"

export async function GET() {
  try {
    const liveState = getLive()
    return NextResponse.json(liveState)
  } catch (error) {
    console.error("Error getting live state:", error)
    return NextResponse.json({ url: null, source: null, updatedAt: null })
  }
}
