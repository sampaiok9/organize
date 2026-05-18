import { type NextRequest, NextResponse } from "next/server"
import { handleTelegramUpdate } from "@/lib/live-streaming"

export const dynamic = "force-dynamic"

export async function POST(request: NextRequest) {
  try {
    const update = await request.json()
    handleTelegramUpdate(update)
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Webhook error:", error)
    return NextResponse.json({ success: false }, { status: 500 })
  }
}
