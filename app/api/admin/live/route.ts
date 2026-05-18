import { type NextRequest, NextResponse } from "next/server"

const ADMIN_KEY = process.env.ADMIN_KEY || "admin123"

// In-memory storage for live link (in production, use a database)
let liveData = {
  url: null as string | null,
  scheduledTime: "10:15",
  publishedAt: null as number | null,
}

export async function GET(request: NextRequest) {
  const adminKey = request.headers.get("admin-key")

  if (adminKey !== ADMIN_KEY) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  return NextResponse.json(liveData)
}

export async function POST(request: NextRequest) {
  const adminKey = request.headers.get("admin-key")

  if (adminKey !== ADMIN_KEY) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const body = await request.json()
    const { url, scheduledTime } = body

    // Validate URL
    if (url && !url.includes("meet.google.com")) {
      return NextResponse.json({ error: "Invalid Google Meet URL" }, { status: 400 })
    }

    liveData = {
      url: url || null,
      scheduledTime: scheduledTime || "10:15",
      publishedAt: url ? Date.now() : null,
    }

    console.log("[v0] Live link updated:", liveData)

    return NextResponse.json({ success: true, data: liveData })
  } catch (error) {
    console.error("[v0] Error updating live link:", error)
    return NextResponse.json({ error: "Failed to update live link" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  const adminKey = request.headers.get("admin-key")

  if (adminKey !== ADMIN_KEY) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  liveData = {
    url: null,
    scheduledTime: "10:15",
    publishedAt: null,
  }

  console.log("[v0] Live link deleted")

  return NextResponse.json({ success: true })
}
