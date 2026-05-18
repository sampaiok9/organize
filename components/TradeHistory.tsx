"use client"

import { useState, useEffect, useRef, memo, useMemo, useCallback } from "react"
import { Clock, TrendingUp, TrendingDown, ArrowUp, ArrowDown, AlertCircle, Loader2 } from "lucide-react"

interface BrokerTrade {
  id: string
  symbol: string
  pnl: number
  status: string
  closeTime?: number
  createdAt: string
  isDemo: boolean
  withBonus: boolean
  reverted: boolean
  result?: string
  direction?: string
  amount?: number
  valor?: string
  retorno?: string
  payout?: string
  win_amount?: number
}

interface TradeDisplay {
  id: string
  pair: string
  timestamp: Date
  pnl: number
  direction?: string
  result?: string
}

interface TradeHistoryProps {
  botRunning: boolean
  cooldownActive?: boolean
  activeTrade?: {
    id: string
    symbol: string
    direction: string
    amount: number
    openTime: string
  } | null
  trades?: any[]
  onTradeResult?: (tradeId: string, result: { result: string; pnl: number }) => void
}

export default memo(function TradeHistory({
  botRunning,
  activeTrade,
  cooldownActive = false,
  trades: tradesProp = [],
  onTradeResult,
}: TradeHistoryProps) {
  const [userToken, setUserToken] = useState<string>("")
  const [userId, setUserId] = useState<string>("")
  const [trades, setTrades] = useState<TradeDisplay[]>([])
  const [isConnected, setIsConnected] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [timeRemaining, setTimeRemaining] = useState<string>("01:00")

  const sessionStartRef = useRef<Date>(new Date())
  const pollingIntervalRef = useRef<NodeJS.Timeout>()
  const clearTimeoutRef = useRef<NodeJS.Timeout>()
  const lastTradeIdRef = useRef<string | null>(null)
  const sessionTradeIdsRef = useRef<Set<string>>(new Set())
  const activeTradePollingRef = useRef<NodeJS.Timeout>()
  const processedTradesRef = useRef<Set<string>>(new Set())
  const retryCountRef = useRef<number>(0)
  const MAX_RETRIES = 10
  const initialLoadRef = useRef<boolean>(true)

  useEffect(() => {
    if (typeof window === "undefined") return

    const storedToken = localStorage.getItem("mybroker_token")
    const storedUserId = localStorage.getItem("mybroker_user_id")
    if (storedToken) {
      setUserToken(storedToken)
    }
    if (storedUserId) {
      setUserId(storedUserId)
    }
  }, [])

  const fetchTrades = async (token: string, userIdParam: string): Promise<BrokerTrade[]> => {
    try {
      const headers = {
        "api-token": token,
        "x-user-id": userIdParam,
        "x-timestamp": Date.now().toString(),
      }

      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 15000)

      const response = await fetch("/api/trades?page=1&pageSize=100", {
        headers,
        signal: controller.signal,
        cache: "no-store",
      })

      clearTimeout(timeoutId)

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          throw new Error("TOKEN_EXPIRED")
        }
        throw new Error(`API Error: ${response.status}`)
      }

      const data = await response.json()

      if (data.error && data.data?.length === 0) {
        if (data.error !== "Failed to fetch trades") {
          throw new Error(data.error)
        }
      }

      retryCountRef.current = 0
      initialLoadRef.current = false

      const trades = data.data || []

      return trades
        .filter((trade: any) => {
          const hasResult = trade.result && trade.result !== null && trade.result !== "pending"
          if (!hasResult || trade.reverted) {
            return false
          }
          return true
        })
        .map((trade: any) => {
          let pnlValue = 0
          if (trade.profit !== undefined && trade.profit !== null) {
            pnlValue = Number.parseFloat(trade.profit.toString())
          }
          return {
            ...trade,
            pnl: pnlValue,
          }
        })
    } catch (err: any) {
      console.error("[v0] Error fetching trades:", err.message)
      throw err
    }
  }

  const processNewTrades = (apiTrades: BrokerTrade[]) => {
    const sessionStart = sessionStartRef.current.getTime()

    const newTrades = apiTrades
      .filter((trade) => {
        if (sessionTradeIdsRef.current.has(trade.id)) {
          return true
        }

        const tradeTime = new Date(trade.closeTime || trade.createdAt).getTime()
        if (tradeTime >= sessionStart) {
          sessionTradeIdsRef.current.add(trade.id)
          return true
        }

        return false
      })
      .map((trade) => ({
        id: trade.id,
        pair: trade.symbol || "UNKNOWN",
        timestamp: new Date(trade.closeTime || trade.createdAt),
        pnl: trade.pnl || 0,
        direction: trade.direction,
        result: trade.result,
      }))
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())

    setTrades(newTrades)
  }

  useEffect(() => {
    if (activeTrade && activeTrade.id && !sessionTradeIdsRef.current.has(activeTrade.id)) {
      sessionTradeIdsRef.current.add(activeTrade.id)
    }
  }, [activeTrade])

  useEffect(() => {
    if (userToken && userId && botRunning) {
      initialLoadRef.current = true
      retryCountRef.current = 0

      const pollTrades = async () => {
        try {
          setIsLoading(true)
          const apiTrades = await fetchTrades(userToken, userId)
          processNewTrades(apiTrades)
          setError(null)
          setIsConnected(true)
        } catch (err: any) {
          retryCountRef.current++

          const shouldShowError = retryCountRef.current >= MAX_RETRIES && !initialLoadRef.current

          if (shouldShowError && !activeTrade && !cooldownActive) {
            if (err.message === "TOKEN_EXPIRED") {
              setError("Sessão expirada. Reconecte sua conta na página de token.")
              setIsConnected(false)
            } else if (err.name === "AbortError") {
              setError("Tempo limite excedido. Verifique sua conexão.")
            } else {
              setError("Erro ao conectar com a API. Tentando reconectar...")
            }
            retryCountRef.current = 0
          }
        } finally {
          setIsLoading(false)
        }
      }

      const startPolling = () => {
        if (pollingIntervalRef.current) {
          clearInterval(pollingIntervalRef.current)
        }

        const interval = activeTrade ? 1000 : 3000
        pollingIntervalRef.current = setInterval(pollTrades, interval)
      }

      pollTrades()
      startPolling()

      return () => {
        if (pollingIntervalRef.current) {
          clearInterval(pollingIntervalRef.current)
        }
      }
    } else {
      setIsConnected(false)
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current)
      }
    }

    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current)
      }
      if (clearTimeoutRef.current) {
        clearTimeout(clearTimeoutRef.current)
      }
    }
  }, [botRunning, cooldownActive, userToken, userId, activeTrade])

  const displayTrades = useMemo(() => {
    if (!tradesProp || tradesProp.length === 0) return []

    return tradesProp
      .filter((trade) => {
        const isPending = trade.status === "PENDING" || trade.result === "pending" || !trade.result
        return !isPending
      })
      .map((trade) => ({
        id: trade.id,
        pair: trade.symbol || "UNKNOWN",
        timestamp: new Date(trade.timestamp || trade.closeTime || trade.createdAt || trade.created_at || Date.now()),
        pnl: trade.pnl !== undefined ? trade.pnl : trade.profit !== undefined ? trade.profit : 0,
        direction: trade.direction,
        result: trade.result,
      }))
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
  }, [tradesProp])

  useEffect(() => {
    setTrades(displayTrades)
  }, [displayTrades])

  const formatPnL = (value: any) => {
    const numValue = typeof value === "number" ? value : Number.parseFloat(value) || 0
    const formatted = Math.abs(numValue).toFixed(2)
    return numValue >= 0 ? `+R$${formatted}` : `-R$${formatted}`
  }

  const formatTime = (date: Date | string | number) => {
    try {
      const dateObj = date instanceof Date ? date : new Date(date)

      if (isNaN(dateObj.getTime())) {
        console.error("[v0] Data inválida recebida:", date)
        return "Hora inválida"
      }

      return dateObj.toLocaleTimeString("pt-BR", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      })
    } catch (error) {
      console.error("[v0] Erro ao formatar data:", error, "Data recebida:", date)
      return "Hora inválida"
    }
  }

  const stats = useMemo(() => {
    const winsCount = trades.filter((t) => {
      const result = t.result?.toUpperCase()
      return result === "WIN" || result === "WON"
    }).length
    const lossesCount = trades.filter((t) => {
      const result = t.result?.toUpperCase()
      return result === "LOSS" || result === "LOSE" || result === "LOST"
    }).length
    const drawsCount = trades.filter((t) => {
      const result = t.result?.toUpperCase()
      return result === "DRAW" || result === "TIE" || result === "EMPATE"
    }).length

    const totalPnL = trades.reduce((sum, t) => {
      const value = typeof t.pnl === "number" ? t.pnl : Number.parseFloat(String(t.pnl)) || 0
      return sum + value
    }, 0)

    const totalDecisiveOperations = winsCount + lossesCount

    return {
      total: trades.length,
      wins: winsCount,
      losses: lossesCount,
      draws: drawsCount,
      totalPnL,
      successRate: totalDecisiveOperations > 0 ? (winsCount / totalDecisiveOperations) * 100 : 0,
    }
  }, [trades])

  const getTradeArrow = (trade: TradeDisplay) => {
    const direction = trade.direction?.toUpperCase()

    if (direction === "CALL" || direction === "BUY") {
      return <ArrowUp className="w-5 h-5 text-green-400" />
    }

    if (direction === "PUT" || direction === "SELL") {
      return <ArrowDown className="w-5 h-5 text-red-400" />
    }

    return trade.pnl >= 0 ? (
      <TrendingUp className="w-5 h-5 text-green-400" />
    ) : (
      <TrendingDown className="w-5 h-5 text-red-400" />
    )
  }

  useEffect(() => {
    if (!activeTrade || !activeTrade.id || !userToken) {
      if (activeTradePollingRef.current) {
        clearInterval(activeTradePollingRef.current)
      }
      return
    }

    if (processedTradesRef.current.has(activeTrade.id)) {
      return
    }

    const calculateTimeRemaining = () => {
      const openTime = new Date(activeTrade.openTime)
      const durationMs = 60 * 1000
      const expiresAt = new Date(openTime.getTime() + durationMs)
      const now = new Date()
      const remainingMs = Math.max(0, expiresAt.getTime() - now.getTime())
      
      const minutes = Math.floor(remainingMs / 60000)
      const seconds = Math.floor((remainingMs % 60000) / 1000)
      
      return `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`
    }

    setTimeRemaining(calculateTimeRemaining())

    const countdownInterval = setInterval(() => {
      setTimeRemaining(calculateTimeRemaining())
    }, 1000)

    const pollActiveTradeResult = async () => {
      try {
        const response = await fetch(`/api/trades/consult?tradeId=${activeTrade.id}`, {
          headers: {
            "api-token": userToken,
            "x-user-id": userId,
          },
        })

        if (!response.ok) {
          return
        }

        const data = await response.json()

        const hasFinalResult =
          data.result && data.result !== "pending" && data.result !== null && data.status !== "PENDING"

        if (hasFinalResult) {
          processedTradesRef.current.add(activeTrade.id)

          if (activeTradePollingRef.current) {
            clearInterval(activeTradePollingRef.current)
          }

          if (countdownInterval) {
            clearInterval(countdownInterval)
          }

          if (onTradeResult) {
            onTradeResult(activeTrade.id, {
              result: data.result,
              pnl: data.pnl || 0,
            })
          }
        }
      } catch (error) {
        // Silently handle polling errors
      }
    }

    pollActiveTradeResult()

    activeTradePollingRef.current = setInterval(pollActiveTradeResult, 5000)

    return () => {
      if (activeTradePollingRef.current) {
        clearInterval(activeTradePollingRef.current)
      }
      if (countdownInterval) {
        clearInterval(countdownInterval)
      }
    }
  }, [activeTrade, userToken, userId, onTradeResult])

  return (
    <div className="bg-gray-900 text-white p-4 sm:p-6 rounded-lg max-w-2xl lg:max-w-4xl xl:max-w-5xl mx-auto border border-purple-500/30">
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div></div>
        </div>
        {!userToken && (
          <div className="mt-2 p-2 bg-orange-900/30 border border-orange-700 rounded text-orange-400 text-xs">
            ⚠️ Faça login na página de token primeiro para conectar sua conta
          </div>
        )}
      </div>

      <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-700">
        <h2 className="text-xl font-bold">Histórico de Operações - Sessão</h2>
        <div className="flex items-center gap-4"></div>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-900/30 border border-red-700 rounded-lg flex items-center gap-2 text-red-400">
          <AlertCircle className="w-5 h-5" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-6 gap-3 mb-4">
        <div className="bg-gray-800 p-3 rounded-lg text-center">
          <div className="text-gray-400 text-xs">Total</div>
          <div className="font-bold text-lg">{stats.total}</div>
        </div>
        <div className="bg-gray-800 p-3 rounded-lg text-center">
          <div className="text-gray-400 text-xs">Wins</div>
          <div className="font-bold text-lg text-green-400">{stats.wins}</div>
        </div>
        <div className="bg-gray-800 p-3 rounded-lg text-center">
          <div className="text-gray-400 text-xs">Losses</div>
          <div className={`font-bold text-lg ${stats.losses > 0 ? "text-red-400" : "text-white"}`}>{stats.losses}</div>
        </div>
        <div className="bg-gray-800 p-3 rounded-lg text-center">
          <div className="text-gray-400 text-xs">Empates</div>
          <div className="font-bold text-lg text-white">{stats.draws}</div>
        </div>
        <div className="bg-gray-800 p-3 rounded-lg text-center">
          <div className="text-gray-400 text-xs">Assetividade</div>
          <div className={`font-bold text-lg ${stats.successRate > 0 ? "text-green-400" : "text-white"}`}>
            {stats.successRate.toFixed(1)}%
          </div>
        </div>
        <div className="bg-gray-800 p-3 rounded-lg text-center">
          <div className="text-gray-400 text-xs">Lucro Real</div>
          <div className={`font-bold text-lg ${stats.totalPnL >= 0 ? "text-green-400" : "text-red-400"}`}>
            {formatPnL(stats.totalPnL)}
          </div>
        </div>
      </div>

      <div className="space-y-2 max-h-96 lg:max-h-[500px] overflow-y-auto">
        {activeTrade && (
          <div className="flex items-center justify-between bg-blue-900/30 border-2 border-blue-500/50 p-3 rounded-lg animate-pulse">
            <div className="flex items-center gap-3">
              <Loader2 className="w-5 h-5 text-blue-400 animate-spin" />
              <div className="font-semibold flex items-center gap-2">
                {activeTrade.symbol}
                <span className="text-xs bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded-full">Em andamento</span>
              </div>
            </div>
            <div className="font-bold text-base text-blue-400">R${activeTrade.amount.toFixed(2)}</div>
          </div>
        )}

        {isLoading && trades.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-400 mx-auto mb-2"></div>
            <p>Carregando trades...</p>
          </div>
        ) : trades.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Clock className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p>{botRunning ? "Aguardando trades da sessão..." : "Inicie o bot para ver os trades"}</p>
          </div>
        ) : (
          trades.map((trade) => (
            <div
              key={trade.id}
              className="flex items-center justify-between bg-gray-800 p-3 rounded-lg hover:bg-gray-750 transition-colors"
            >
              <div className="flex items-center gap-3">
                {getTradeArrow(trade)}
                <div className="font-semibold">{trade.pair}</div>
              </div>
              <div className={`font-bold text-lg ${trade.pnl >= 0 ? "text-green-400" : "text-red-400"}`}>
                {formatPnL(trade.pnl)}
              </div>
              <div
                className={`font-bold text-lg ${
                  ["WIN", "WON"].includes(trade.result?.toUpperCase() || "")
                    ? "text-green-400"
                    : ["LOSS", "LOSE", "LOST"].includes(trade.result?.toUpperCase() || "")
                      ? "text-red-400"
                      : "text-gray-400"
                }`}
              >
                {trade.result}
              </div>
            </div>
          ))
        )}
      </div>

      <div className="mt-4 pt-3 border-t border-gray-700 text-xs text-gray-400 text-center">
        Sessão iniciada: {formatTime(sessionStartRef.current)}
        {!botRunning && cooldownActive && (
          <div className="text-yellow-400 mt-1">⏱️ Aguardando trades finais por 1 minuto</div>
        )}
      </div>
    </div>
  )
})
