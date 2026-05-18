interface PartnerApiOptions {
  method?: string
  body?: any
  headers?: Record<string, string>
  partnerId?: string
}

export class PartnerAPI {
  private static getPartnerHeaders(partnerId?: string): Record<string, string> {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      "x-timestamp": String(Date.now()),
    }

    const userId = localStorage.getItem("mybroker_user_id")
    if (userId) {
      headers["x-user-id"] = userId
    }

    // Add x-partner header if partner info is available
    if (partnerId) {
      headers["x-partner"] = partnerId
    } else {
      // Try to get from localStorage
      const storedPartner = localStorage.getItem("x-partner-info")
      if (storedPartner) {
        try {
          const partnerInfo = JSON.parse(storedPartner)
          headers["x-partner"] = `${partnerInfo.type}:${partnerInfo.id}`
        } catch (error) {
          console.error("[v0] Error parsing partner info for headers:", error)
          headers["x-partner"] = "legacy:default"
        }
      } else {
        headers["x-partner"] = "legacy:default"
      }
    }

    return headers
  }

  static async request(url: string, options: PartnerApiOptions = {}) {
    const { method = "GET", body, headers: customHeaders, partnerId } = options

    const headers = {
      ...this.getPartnerHeaders(partnerId),
      ...customHeaders,
    }

    const config: RequestInit = {
      method,
      headers,
    }

    if (body && method !== "GET") {
      config.body = typeof body === "string" ? body : JSON.stringify(body)
    }

    console.log("[v0] Partner API request with headers:", headers)

    try {
      const response = await fetch(url, config)
      return response
    } catch (error) {
      console.error("[v0] Partner API request failed:", error)
      throw error
    }
  }

  static async fetchWithPartner(url: string, partnerId?: string) {
    return this.request(url, { partnerId })
  }

  static async postWithPartner(url: string, data: any, partnerId?: string) {
    return this.request(url, {
      method: "POST",
      body: data,
      partnerId,
    })
  }
}
