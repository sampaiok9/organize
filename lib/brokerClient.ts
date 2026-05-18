// =======================
// Broker API Client
// =======================

// Environment variables
const API_BASE = "https://zyrooption.com/api/bot"

// Type definitions matching the existing MyBrokerAPI interface
export interface UserData {
  user_id: string
  id: number
  email: string
  name: string
  demo_balance: number
  real_balance: number
}

export interface Trade {
  id: string
  symbol: string
  direction: "up" | "down"
  stake: number
  entry_price: number
  payout_percentage: number
  result?: "win" | "loss" | "pending"
  profit?: number
  created_at: string
  expires_at: string
  closed_at?: string
}

export interface Wallet {
  balance: number
  demo_balance: number
}

export interface Asset {
  symbol: string
  payout: number
  is_active: boolean
}

export interface LoginResponse {
  success: boolean
  access_token: string
  refresh_token: string
  expires_in: number
}

export interface RefreshResponse {
  success: boolean
  access_token: string
  refresh_token: string
  expires_in: number
}

export interface TradeResponse {
  success: boolean
  trade: {
    id: string
    symbol: string
    direction: "up" | "down"
    stake: number
    entry_price: number
    payout_percentage: number
    expires_at: string
  }
  new_balance: number
}

export interface TradesListResponse {
  trades: Trade[]
}

/**
 * Broker API Client
 * Client para a nova API em https://broker.0h7gwk.easypanel.host/api/bot
 */
export class RivoxBrokerClient {
  private accessToken: string
  private refreshToken?: string
  private userId?: string

  constructor(accessToken: string, userId?: string, refreshToken?: string) {
    this.accessToken = accessToken
    this.userId = userId
    this.refreshToken = refreshToken
  }

  setUserRestrictions(restrictions: { otc_enabled: boolean; forex_enabled: boolean; crypto_enabled: boolean }) {
    console.log('[v0] User restrictions set:', restrictions)
  }

  private async request<T>(endpoint: string, options: RequestInit = {}, retries = 3): Promise<T> {
    const url = `${API_BASE}${endpoint}`

    const headers = new Headers({
      "Content-Type": "application/json",
      Authorization: `Bearer ${this.accessToken}`,
    })

    if (options.headers) {
      const extra = new Headers(options.headers as HeadersInit)
      extra.forEach((v, k) => headers.set(k, v))
    }

    let lastError: Error | null = null

    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        // Create AbortController for timeout
        const controller = new AbortController()
        const timeoutId = setTimeout(() => controller.abort(), 15000) // 15 second timeout

        const response = await fetch(url, {
          ...options,
          headers,
          cache: "no-store",
          signal: controller.signal,
        })

        clearTimeout(timeoutId)

        if (!response.ok) {
          const errorText = await response.text().catch(() => "")
          console.error("[v0] BrokerClient API Error - Status:", response.status, "Response:", errorText, "URL:", url, "Method:", options.method)

          // Don't retry on auth errors
          if (response.status === 401) {
            console.error("[v0] BrokerClient: 401 Unauthorized -", errorText)
            throw new Error(`401 Unauthorized: Token inválido ou expirado. ${errorText}`)
          }
          
          if (response.status === 403) {
            console.error("[v0] BrokerClient: 403 Forbidden -", errorText)
            throw new Error(`403 Forbidden: Acesso negado. Sua conta pode estar restrita ou o token não tem permissão. ${errorText}`)
          }

          // Retry on server errors
          if (response.status >= 500 && attempt < retries) {
            lastError = new Error(`API Error (${response.status}): ${errorText}`)
            await new Promise((resolve) => setTimeout(resolve, 1000 * attempt))
            continue
          }

          throw new Error(`API Error (${response.status}): ${errorText}`)
        }

        return response.json() as Promise<T>
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error))

        // Check if it's a retriable error
        const isRetriable =
          lastError.message.includes("Load failed") ||
          lastError.message.includes("fetch failed") ||
          lastError.message.includes("network") ||
          lastError.message.includes("timeout") ||
          lastError.message.includes("aborted") ||
          lastError.name === "AbortError"

        if (isRetriable && attempt < retries) {
          await new Promise((resolve) => setTimeout(resolve, 1000 * attempt))
          continue
        }

        throw lastError
      }
    }

    throw lastError || new Error("Request failed after retries")
  }

  // ====== Authentication Methods ======

  static async login(email: string, password: string): Promise<LoginResponse> {
    const url = `${API_BASE}/auth`

    console.log("[v0] Login Request URL:", url)
    console.log("[v0] Login Request Payload:", { email, password })

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
        cache: "no-store",
      })

      console.log("[v0] Login Response status:", response.status)
      const responseText = await response.text()
      console.log("[v0] Login Response body:", responseText)

      if (!response.ok) {
        console.error("[v0] Login Error - Status:", response.status)

        try {
          const errorJson = JSON.parse(responseText)
          console.error("[v0] Login Error JSON:", errorJson)
          throw new Error(`Login failed: ${response.status} - ${JSON.stringify(errorJson)}`)
        } catch {
          throw new Error(`Login failed: ${response.status} - ${responseText}`)
        }
      }

      const data = JSON.parse(responseText)
      console.log("[v0] Login successful")
      return data as LoginResponse
    } catch (error) {
      console.error("[v0] Login fetch error:", error)
      throw error
    }
  }

  static async refresh(refreshToken: string): Promise<RefreshResponse> {
    const url = `${API_BASE}/refresh`

    console.log("[v0] Refresh Token Request:", url)

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ refresh_token: refreshToken }),
      cache: "no-store",
    })

    console.log("[v0] Refresh Response status:", response.status)

    if (!response.ok) {
      const errorText = await response.text().catch(() => "")
      console.error("[v0] Refresh Error:", errorText)
      throw new Error(`Token refresh failed: ${response.status}`)
    }

    const data = await response.json()
    console.log("[v0] Token refreshed successfully")
    return data as RefreshResponse
  }

  static async validateToken(token: string): Promise<UserData> {
    const client = new RivoxBrokerClient(token)
    return client.getProfile()
  }

  // ====== User Methods ======

  async getProfile(): Promise<UserData> {
    return this.request<any>("/profile").then(data => ({
      user_id: data.id?.toString() || "",
      id: data.id || 0,
      email: data.email || "",
      name: data.name || "",
      demo_balance: data.demo_balance || 0,
      real_balance: data.real_balance || 0,
    }))
  }

  async getBalance(): Promise<Wallet> {
    return this.request<Wallet>("/balance")
  }

  // ====== Wallet Methods ======

  async getWallets(): Promise<Wallet[]> {
    const balance = await this.getBalance()
    return [balance]
  }

  async getBalances(): Promise<Wallet[]> {
    return this.getWallets()
  }

  // ====== Asset Methods ======

  async getAssets(): Promise<Asset[]> {
    const response = await this.request<{ assets: Asset[] }>("/assets")
    return response.assets || []
  }

  async getSymbols(): Promise<Asset[]> {
    return this.getAssets()
  }

  async getFilteredAssets(): Promise<Asset[]> {
    return this.getAssets()
  }

  // ====== Trade Methods ======

  async openTrade(tradeData: {
    symbol: string
    direction: "up" | "down" | "BUY" | "SELL"
    amount: number
    duration_seconds?: number
  }): Promise<Trade> {
    const direction: "up" | "down" = tradeData.direction === "down" || tradeData.direction === "SELL" ? "down" : "up"

    const payload = {
      symbol: tradeData.symbol,
      direction,
      stake: tradeData.amount,
      duration_seconds: tradeData.duration_seconds || 60,
    }

    console.log("[v0] BrokerClient openTrade - Sending:", JSON.stringify(payload))

    const response = await this.request<TradeResponse>("/trade", {
      method: "POST",
      body: JSON.stringify(payload),
    })

    return response.trade
  }

  async getTrades(
    pageOrStatus?: number | "open" | "closed" | "all",
    pageSizeOrLimit?: number,
    offset?: number,
  ): Promise<TradesListResponse> {
    const params = new URLSearchParams()

    // Support both pagination styles
    if (typeof pageOrStatus === "number") {
      const page = pageOrStatus
      const pageSize = pageSizeOrLimit || 50
      params.set("limit", pageSize.toString())
      params.set("offset", ((page - 1) * pageSize).toString())
    } else if (pageOrStatus) {
      params.set("status", pageOrStatus)
      params.set("limit", (pageSizeOrLimit || 50).toString())
      params.set("offset", (offset || 0).toString())
    } else {
      params.set("limit", (pageSizeOrLimit || 50).toString())
      params.set("offset", (offset || 0).toString())
    }

    return this.request<TradesListResponse>(`/trades?${params.toString()}`)
  }

  async getTradeById(id: string): Promise<Trade> {
    return this.request<Trade>(`/${id}`)
  }

  async checkTradeStatus(tradeId: string): Promise<Trade> {
    return this.getTradeById(tradeId)
  }

  // ====== Deprecated/Unsupported Methods ======

  async getHistory(symbolCode: string, crypto: number, from: number, end: number): Promise<any> {
    throw new Error("getHistory is not supported by the new API")
  }

  async getDeposits(): Promise<any[]> {
    throw new Error("getDeposits is not supported by the new API")
  }

  async getWithdrawals(): Promise<any[]> {
    throw new Error("getWithdrawals is not supported by the new API")
  }

  async getSymbolPrice(pair: string): Promise<any> {
    throw new Error("getSymbolPrice is not supported by the new API")
  }
}

export const RivoxBrokerClientAlias = RivoxBrokerClient
export type RivoxAuthResponseAlias = LoginResponse
export type RivoxClientDataAlias = UserData

/**
 * Helper function to create a RivoxBrokerClient instance
 * Reads token from localStorage (client-side) or returns null
 */
export function getRivoxBrokerClient(): RivoxBrokerClient | null {
  if (typeof window === "undefined") return null

  const token = localStorage.getItem("mybroker_token")
  const userId = localStorage.getItem("mybroker_user_id")
  if (!token) return null

  return new RivoxBrokerClient(token, userId || undefined)
}

/**
 * Server-side helper to create RivoxBrokerClient with provided token
 */
export function createRivoxBrokerClient(accessToken: string, userId?: string): RivoxBrokerClient {
  return new RivoxBrokerClient(accessToken, userId)
}
