import { type NextRequest, NextResponse } from "next/server"
import { RivoxBrokerClient } from "@/lib/brokerClient"

async function fetchWithRetry<T>(fn: () => Promise<T>, maxRetries = 3): Promise<T> {
  let lastError: Error | null = null

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await fn()
    } catch (error: any) {
      lastError = error
      console.log(`[v0] Trades fetch attempt ${attempt + 1}/${maxRetries} failed:`, error.message)

      // Don't retry on auth errors
      if (error.message?.includes("401") || error.message?.includes("403")) {
        throw error
      }

      // Wait before retrying (exponential backoff)
      if (attempt < maxRetries - 1) {
        await new Promise((resolve) => setTimeout(resolve, 1000 * Math.pow(2, attempt)))
      }
    }
  }

  throw lastError
}

export async function GET(request: NextRequest) {
  try {
    console.log("[v0] Server-side trades API called")

    const apiToken = request.headers.get("api-token")
    const userId = request.headers.get("x-user-id")

    if (!apiToken) {
      console.log("[v0] No API token provided")
      return NextResponse.json({ error: "API token required" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const page = Number.parseInt(searchParams.get("page") || "1")
    const pageSize = Number.parseInt(searchParams.get("pageSize") || "20")

    const rivoxClient = new RivoxBrokerClient(apiToken, userId || undefined)

    const response = await fetchWithRetry(() => rivoxClient.getTrades(page, pageSize))

    const mappedData = {
      data: response.trades || [],
      currentPage: page,
      perPage: pageSize,
      lastPage: Math.ceil((response.count || 0) / pageSize),
      total: response.count || 0,
      count: response.trades?.length || 0,
    }

    console.log("[v0] Trades loaded:", mappedData.data ? `${mappedData.data.length} trades` : "no data field")
    return NextResponse.json(mappedData)
  } catch (error: any) {
    console.error("[v0] Trades API error:", error.message || error)

    const status = error.message?.includes("401") || error.message?.includes("403") ? 401 : 500

    return NextResponse.json(
      {
        data: [],
        currentPage: 1,
        perPage: 20,
        lastPage: 1,
        total: 0,
        count: 0,
        error: status === 401 ? "Session expired" : "Failed to fetch trades",
      },
      { status },
    )
  }
}
