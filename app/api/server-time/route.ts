import { NextResponse } from "next/server"

export async function GET() {
  return NextResponse.json(
    {
      serverTime: Date.now(),
      timestamp: new Date().toISOString(),
    },
    {
      headers: {
        'Cache-Control': 'private, max-age=30, stale-while-revalidate=60'
      }
    }
  )
}
