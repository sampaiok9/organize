// Token refresh system with proactive renewal
// Token expires in 1 hour (3600 seconds), we refresh 5 minutes before

const REFRESH_BUFFER_MS = 5 * 60 * 1000 // 5 minutes before expiry
let refreshTimer: NodeJS.Timeout | null = null
let isRefreshing = false

/**
 * Get token expiration time from localStorage
 */
function getTokenExpiry(): number | null {
  if (typeof window === "undefined") return null
  const expiry = localStorage.getItem("mybroker_token_expiry")
  return expiry ? parseInt(expiry, 10) : null
}

/**
 * Check if token is expired or about to expire
 */
export function isTokenExpired(): boolean {
  const expiry = getTokenExpiry()
  if (!expiry) return true
  return Date.now() >= expiry - REFRESH_BUFFER_MS
}

/**
 * Check if token is completely expired (no grace period)
 */
export function isTokenFullyExpired(): boolean {
  const expiry = getTokenExpiry()
  if (!expiry) return true
  return Date.now() >= expiry
}

/**
 * Save token data to localStorage
 */
export function saveTokenData(accessToken: string, refreshToken: string, expiresIn: number) {
  if (typeof window === "undefined") return
  
  const expiryTime = Date.now() + (expiresIn * 1000)
  localStorage.setItem("mybroker_token", accessToken)
  localStorage.setItem("mybroker_refresh_token", refreshToken)
  localStorage.setItem("mybroker_token_expiry", expiryTime.toString())
  
  // Schedule proactive refresh
  scheduleTokenRefresh(expiresIn)
}

/**
 * Schedule automatic token refresh before expiry
 */
function scheduleTokenRefresh(expiresIn: number) {
  if (typeof window === "undefined") return
  
  // Clear any existing timer
  if (refreshTimer) {
    clearTimeout(refreshTimer)
    refreshTimer = null
  }
  
  // Schedule refresh 5 minutes before expiry
  const refreshDelay = Math.max((expiresIn * 1000) - REFRESH_BUFFER_MS, 60000) // At least 1 minute
  
  refreshTimer = setTimeout(async () => {
    console.log("[v0] Proactive token refresh triggered")
    await refreshAccessToken()
  }, refreshDelay)
}

/**
 * Initialize token refresh system on page load
 */
export function initTokenRefresh() {
  if (typeof window === "undefined") return
  
  const token = localStorage.getItem("mybroker_token")
  const refreshToken = localStorage.getItem("mybroker_refresh_token")
  const expiry = getTokenExpiry()
  
  if (!token || !refreshToken) {
    return
  }
  
  if (expiry) {
    const timeUntilExpiry = expiry - Date.now()
    
    if (timeUntilExpiry <= 0) {
      // Token already expired, try to refresh immediately
      console.log("[v0] Token expired, refreshing immediately...")
      refreshAccessToken()
    } else if (timeUntilExpiry <= REFRESH_BUFFER_MS) {
      // Token about to expire, refresh now
      console.log("[v0] Token expiring soon, refreshing...")
      refreshAccessToken()
    } else {
      // Token still valid, schedule refresh
      const refreshDelay = timeUntilExpiry - REFRESH_BUFFER_MS
      console.log(`[v0] Token valid, scheduling refresh in ${Math.round(refreshDelay / 60000)} minutes`)
      scheduleTokenRefresh(Math.floor(timeUntilExpiry / 1000))
    }
  }
}

/**
 * Refresh access token using refresh token
 */
export async function refreshAccessToken(): Promise<string | null> {
  // Prevent multiple simultaneous refresh attempts
  if (isRefreshing) {
    console.log("[v0] Refresh already in progress, waiting...")
    // Wait for the current refresh to complete
    await new Promise(resolve => setTimeout(resolve, 1000))
    const token = localStorage.getItem("mybroker_token")
    return token
  }
  
  isRefreshing = true
  
  try {
    const refreshToken = localStorage.getItem("mybroker_refresh_token")

    if (!refreshToken) {
      console.log("[v0] No refresh token found")
      isRefreshing = false
      return null
    }

    console.log("[v0] Attempting to refresh access token...")
    
    const response = await fetch("/api/auth/refresh", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ refresh_token: refreshToken }),
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      console.log("[v0] Token refresh failed:", response.status, errorData)
      
      // Only clear session on definitive auth errors
      if (response.status === 401 && errorData.code === "TOKEN_EXPIRED") {
        console.log("[v0] Refresh token definitively expired")
        clearSession()
        isRefreshing = false
        return null
      }
      
      // For other errors, try to use existing token if not fully expired
      const existingToken = localStorage.getItem("mybroker_token")
      if (existingToken && !isTokenFullyExpired()) {
        console.log("[v0] Using existing token despite refresh failure")
        isRefreshing = false
        return existingToken
      }
      
      isRefreshing = false
      return null
    }

    const data = await response.json()
    console.log("[v0] Token refresh successful")

    // Save new tokens
    saveTokenData(data.access_token, data.refresh_token, data.expires_in || 3600)
    
    isRefreshing = false
    return data.access_token
  } catch (error) {
    console.error("[v0] Token refresh error:", error)
    
    // On network errors, try to use existing token if not expired
    const existingToken = localStorage.getItem("mybroker_token")
    if (existingToken && !isTokenFullyExpired()) {
      console.log("[v0] Using existing token due to network error")
      isRefreshing = false
      return existingToken
    }
    
    isRefreshing = false
    return null
  }
}

/**
 * Clear all session data
 */
export function clearSession() {
  if (typeof window === "undefined") return
  
  if (refreshTimer) {
    clearTimeout(refreshTimer)
    refreshTimer = null
  }
  
  localStorage.removeItem("mybroker_token")
  localStorage.removeItem("mybroker_refresh_token")
  localStorage.removeItem("mybroker_token_expiry")
  localStorage.removeItem("mybroker_user_id")
}

/**
 * Redirect to token page (only when necessary)
 */
export function redirectToTokenPage() {
  clearSession()

  if (typeof window !== "undefined" && !window.location.pathname.includes("/token")) {
    window.location.href = "/token"
  }
}

/**
 * Get valid token, refreshing if necessary
 */
export async function getValidToken(): Promise<string | null> {
  const token = localStorage.getItem("mybroker_token")
  
  if (!token) {
    return null
  }
  
  // If token is expired or about to expire, try to refresh
  if (isTokenExpired()) {
    console.log("[v0] Token expired or expiring soon, refreshing...")
    return await refreshAccessToken()
  }
  
  return token
}

/**
 * Fetch with automatic token refresh
 */
export async function fetchWithTokenRefresh(url: string, options: RequestInit = {}): Promise<Response> {
  let token = await getValidToken()

  if (!token) {
    console.log("[v0] No valid token available")
    throw new Error("No authentication token available")
  }

  const headers = new Headers(options.headers)
  headers.set("api-token", token)

  const userId = localStorage.getItem("mybroker_user_id")
  if (userId) {
    headers.set("x-user-id", userId)
  }

  let response: Response
  
  try {
    response = await fetch(url, {
      ...options,
      headers,
    })
  } catch (networkError) {
    console.error("[v0] Network error during fetch:", networkError)
    throw networkError
  }

  // Handle 401 - token might have been invalidated server-side
  if (response.status === 401) {
    console.log("[v0] Got 401, attempting token refresh...")
    const newToken = await refreshAccessToken()

    if (newToken && newToken !== token) {
      console.log("[v0] Retrying request with new token")
      headers.set("api-token", newToken)
      
      try {
        response = await fetch(url, {
          ...options,
          headers,
        })
      } catch (retryError) {
        console.error("[v0] Network error during retry:", retryError)
        throw retryError
      }

      if (response.status === 401) {
        console.log("[v0] Still getting 401 after refresh")
        // Don't redirect immediately - let the caller handle it
      }
    }
  }

  return response
}
