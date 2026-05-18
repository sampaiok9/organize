import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { token } = await request.json()

    if (!token) {
      return NextResponse.json({ error: "Token is required" }, { status: 400 })
    }

    const GOOGLE_SHEETS_ID = process.env.GOOGLE_SHEETS_ID

    if (!GOOGLE_SHEETS_ID) {
      console.log("[v0] GOOGLE_SHEETS_ID not configured - skipping save to Google Sheets")
      return NextResponse.json({
        success: true,
        message: "Token received but not saved (Google Sheets not configured)",
      })
    }

    // Use Google Sheets API v4 to append data to public sheet
    const url = `https://sheets.googleapis.com/v4/spreadsheets/${GOOGLE_SHEETS_ID}/values/token!A:A:append?valueInputOption=RAW`

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        values: [[token]],
      }),
    })

    if (!response.ok) {
      console.error("[v0] Failed to append to Google Sheets:", response.status, response.statusText)
      return NextResponse.json({ error: "Failed to save to sheet" }, { status: 500 })
    }

    console.log("[v0] Token successfully saved to Google Sheets")
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[v0] Error saving token to Google Sheets:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
