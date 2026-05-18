import type { NextRequest } from "next/server"
import { addSSEClient, removeSSEClient } from "@/lib/live-streaming"

export const dynamic = "force-dynamic"

export async function GET(request: NextRequest) {
  const stream = new ReadableStream({
    start(controller) {
      // Add client and get ID for cleanup
      const clientId = addSSEClient(controller)

      // Send initial connection message
      controller.enqueue(new TextEncoder().encode(`event: connected\ndata: {"status":"connected"}\n\n`))

      // Keep connection alive with periodic pings
      const pingInterval = setInterval(() => {
        try {
          controller.enqueue(new TextEncoder().encode(`event: ping\ndata: {"timestamp":${Date.now()}}\n\n`))
        } catch (error) {
          clearInterval(pingInterval)
          removeSSEClient(clientId)
        }
      }, 30000) // Ping every 30 seconds

      // Cleanup on connection close
      request.signal.addEventListener("abort", () => {
        clearInterval(pingInterval)
        removeSSEClient(clientId)
      })
    },
  })

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "Cache-Control",
    },
  })
}
