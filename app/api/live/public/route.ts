import { type NextRequest, NextResponse } from "next/server"

// This endpoint returns the current live state for all users
export async function GET(request: NextRequest) {
  try {
    // Fetch from the admin API (internal call)
    const adminKey = process.env.ADMIN_KEY || "admin123"
    
    // Use the correct internal URL - avoid SSL issues with request.nextUrl.origin
    const internalUrl = process.env.VERCEL_URL 
      ? `https://${process.env.VERCEL_URL}/api/admin/live`
      : `http://localhost:3000/api/admin/live`

    const response = await fetch(internalUrl, {
      headers: {
        "admin-key": adminKey,
      },
      cache: "no-store",
    })

    if (!response.ok) {
      return NextResponse.json(
        { url: null, scheduledTime: "10:15", publishedAt: null },
        {
          headers: {
            'Cache-Control': 'private, max-age=30, stale-while-revalidate=60'
          }
        }
      )
    }

    const data = await response.json()
    return NextResponse.json(data, {
      headers: {
        'Cache-Control': 'private, max-age=30, stale-while-revalidate=60'
      }
    })
  } catch (error) {
    console.error("[v0] Error fetching live status:", error)
    return NextResponse.json({ url: null, scheduledTime: "10:15", publishedAt: null })
  }
}
