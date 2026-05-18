"use client"

import type React from "react"
import { useEffect, useRef, useCallback } from "react"
import { usePathname, useRouter } from "next/navigation"
import { 
  initTokenRefresh, 
  refreshAccessToken, 
  isTokenExpired, 
  saveTokenData,
  clearSession 
} from "@/lib/tokenRefresh"

const CONNECTION_CHECK_INTERVAL = 5 * 60 * 1000 // 5 minutes for connection check
const MAX_CONSECUTIVE_FAILURES = 3

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const checkIntervalRef = useRef<NodeJS.Timeout | null>(null)
  const failureCountRef = useRef<number>(0)
  const isInitializedRef = useRef<boolean>(false)

  const publicRoutes = ["/token", "/login", "/obrigado", "/token-teste", "/formulario"]

  // Initialize token refresh system on mount
  useEffect(() => {
    if (publicRoutes.includes(pathname)) {
      return
    }

    if (!isInitializedRef.current) {
      console.log("[AuthGuard] Initializing token refresh system")
      initTokenRefresh()
      isInitializedRef.current = true
    }
  }, [pathname])

  const refreshToken = useCallback(async () => {
    try {
      console.log("[AuthGuard] Refreshing token...")
      const newToken = await refreshAccessToken()

      if (newToken) {
        console.log("[AuthGuard] Token refreshed successfully")
        failureCountRef.current = 0
        return true
      } else {
        console.log("[AuthGuard] Token refresh returned null")
        return false
      }
    } catch (error) {
      console.error("[AuthGuard] Error refreshing token:", error)
      return false
    }
  }, [])

  const checkConnection = useCallback(async () => {
    // Skip check on public routes
    if (publicRoutes.includes(pathname)) {
      return true
    }

    const token = localStorage.getItem("mybroker_token")
    if (!token) {
      return false
    }

    // If token is expired, try to refresh first
    if (isTokenExpired()) {
      console.log("[AuthGuard] Token expired, attempting refresh before connection check")
      const refreshed = await refreshToken()
      if (!refreshed) {
        return false
      }
    }

    try {
      const currentToken = localStorage.getItem("mybroker_token")
      const response = await fetch("/api/wallets", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "api-token": currentToken || "",
        },
      })

      // If unauthorized, try to refresh token first
      if (response.status === 401 || response.status === 403) {
        console.log("[AuthGuard] Unauthorized response, attempting token refresh")
        const refreshed = await refreshToken()

        if (!refreshed) {
          console.log("[AuthGuard] Token refresh failed after 401/403")
          failureCountRef.current++
          
          // Only clear session after multiple failures
          if (failureCountRef.current >= MAX_CONSECUTIVE_FAILURES) {
            console.log("[AuthGuard] Too many auth failures, clearing session")
            clearSession()
            return false
          }
          
          // Give it another chance
          return true
        }

        // Token refreshed, connection is valid
        failureCountRef.current = 0
        return true
      }

      // Connection is valid
      failureCountRef.current = 0
      return true
    } catch (error) {
      console.log("[AuthGuard] Connection check error:", error)
      failureCountRef.current++

      // Network errors - don't immediately logout
      if (failureCountRef.current >= MAX_CONSECUTIVE_FAILURES) {
        console.log("[AuthGuard] Too many consecutive network failures")
        // Try one more refresh before giving up
        const refreshed = await refreshToken()

        if (!refreshed) {
          console.log("[AuthGuard] Final refresh attempt failed")
          clearSession()
          return false
        }

        failureCountRef.current = 0
        return true
      }

      // Give network time to recover
      return true
    }
  }, [pathname, refreshToken])

  const performCheck = useCallback(async () => {
    const isConnected = await checkConnection()
    if (!isConnected && !publicRoutes.includes(pathname)) {
      console.log("[AuthGuard] Account disconnected, redirecting to /token")
      router.replace("/token")
    }
  }, [checkConnection, pathname, router])

  // Initial auth check
  useEffect(() => {
    if (publicRoutes.includes(pathname)) {
      return
    }

    const token = localStorage.getItem("mybroker_token")

    if (!token) {
      router.replace("/token")
      return
    }

    // Check if token is expired
    if (isTokenExpired()) {
      console.log("[AuthGuard] Token expired on page load, refreshing...")
      refreshToken().then(success => {
        if (!success) {
          router.replace("/token")
        }
      })
    }
  }, [pathname, router, refreshToken])

  // Periodic connection check
  useEffect(() => {
    // Clear any existing interval
    if (checkIntervalRef.current) {
      clearInterval(checkIntervalRef.current)
    }

    // Don't set interval on public routes
    if (publicRoutes.includes(pathname)) {
      return
    }

    // Set up periodic check (5 minutes)
    checkIntervalRef.current = setInterval(() => {
      console.log("[AuthGuard] Performing periodic connection check")
      performCheck()
    }, CONNECTION_CHECK_INTERVAL)

    // Cleanup on unmount or route change
    return () => {
      if (checkIntervalRef.current) {
        clearInterval(checkIntervalRef.current)
        checkIntervalRef.current = null
      }
    }
  }, [pathname, performCheck])

  // Intercept fetch for auth errors - but be less aggressive
  useEffect(() => {
    if (publicRoutes.includes(pathname)) {
      return
    }

    const originalFetch = window.fetch
    window.fetch = async (...args) => {
      try {
        const response = await originalFetch(...args)

        // Check if this is an API call that failed with auth error
        const url = typeof args[0] === "string" ? args[0] : (args[0] as Request).url
        if (url.includes("/api/") && (response.status === 401 || response.status === 403)) {
          console.log("[AuthGuard] API call returned auth error, will try refresh on next request")
          
          // Don't immediately refresh here - let the calling code handle retry
          // This prevents multiple simultaneous refresh attempts
        }

        return response
      } catch (error) {
        throw error
      }
    }

    return () => {
      window.fetch = originalFetch
    }
  }, [pathname])

  return <>{children}</>
}
