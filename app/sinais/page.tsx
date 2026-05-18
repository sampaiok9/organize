"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { SignalBoard } from "@/components/signal-board"
import TradeHistory from "@/components/TradeHistory"
import { TradeExecutor } from "@/components/trade-executor"
import { ArrowLeft, Wallet, LogOut, Star, Lock, RefreshCw, ShoppingCart, X } from "lucide-react"
import { InsufficientBalanceModal } from "@/components/insufficient-balance-modal"
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog"
import { PartnerAPI } from "@/lib/partner-api"
import { getRivoxBrokerClient } from "@/lib/brokerClient"
import { fetchWithTokenRefresh } from "@/lib/tokenRefresh"
import { SignalAnalysisOverlay } from "@/components/signal-analysis-overlay"
import { SafetyProActiveCard } from "@/components/safety-pro-active-card"
import { SafetyProCopy } from "@/components/safety-pro-copy"
import { BottomNav } from "@/components/bottom-nav"

interface Signal {
  id: string
  time: string
  asset: string
  action: "COMPRA" | "VENDA"
  expiration: string
  status: "PENDENTE" | "EXPIRADO"
  startTime: Date
  expireAt: Date
}

interface Trade {
  id: string
  symbol: string
  amount: number
  direction: string
  status: string
  createdAt: string
  result?: string
  profit?: number
  pnl?: number
  created_at?: string
  closed_at?: string
}

interface User {
  balance: number
}

interface AssetAccuracy {
  [key: string]: number
}

export default function SinaisPage() {
  const [user, setUser] = useState<User>({ balance: 0 })
  const [signals, setSignals] = useState<Signal[]>([])
  const [selectedAsset, setSelectedAsset] = useState<string | null>(null) // Will be set after loading assets with restrictions
  const [isGenerating, setIsGenerating] = useState(false)
  const [showInsufficientBalanceModal, setShowInsufficientBalanceModal] = useState(false)
  const [isLoadingBalance, setIsLoadingBalance] = useState(true)
  const [assetAccuracy, setAssetAccuracy] = useState<AssetAccuracy>({})
  const [serverTimeOffset, setServerTimeOffset] = useState<number>(0)
  const [availableAssets, setAvailableAssets] = useState<any[]>([])
  const [isLoadingAssets, setIsLoadingAssets] = useState(true)
  const [tradeHistory, setTradeHistory] = useState<Trade[]>([])
  const [showVipLimitModal, setShowVipLimitModal] = useState(false)
  const [dailySignalCount, setDailySignalCount] = useState(0)
  const [hasSafetyPro, setHasSafetyPro] = useState(false)
  const [isCheckingSafetyPro, setIsCheckingSafetyPro] = useState(true)
  const [userData, setUserData] = useState<{ email?: string } | null>(null)
  const [showSafetyProModal, setShowSafetyProModal] = useState(false)
  const [autoExecuteEnabled, setAutoExecuteEnabled] = useState(false)
  const [triggerAutoExecute, setTriggerAutoExecute] = useState(false)

  useEffect(() => {
    const initializeAccuracy = () => {
      const savedAccuracy = localStorage.getItem("axecash_asset_accuracy")
      const savedTimestamp = localStorage.getItem("axecash_accuracy_timestamp")

      const now = Date.now()
      const oneHour = 60 * 60 * 1000

      if (savedAccuracy && savedTimestamp) {
        const timestamp = Number.parseInt(savedTimestamp)
        const timeDiff = now - timestamp

        if (timeDiff < oneHour) {
          setAssetAccuracy(JSON.parse(savedAccuracy))

          const timeUntilUpdate = oneHour - timeDiff
          setTimeout(() => {
            updateAccuracy()
          }, timeUntilUpdate)

          return
        }
      }

      updateAccuracy()
    }

    const updateAccuracy = () => {
      const newAccuracy: AssetAccuracy = {
        BTCUSDT: generateAccuracy("BTCUSDT"),
        ETHUSDT: generateAccuracy("ETHUSDT"),
        ADAUSDT: generateAccuracy("ADAUSDT"),
        bitcoin: generateAccuracy("bitcoin"),
        ethereum: generateAccuracy("ethereum"),
        xrp: generateAccuracy("xrp"),
        solana: generateAccuracy("solana"),
        BTCUSD: generateAccuracy("BTCUSD"),
        ETHUSD: generateAccuracy("ETHUSD"),
        XRPUSD: generateAccuracy("XRPUSD"),
        "BTCUSD-OTC": generateAccuracy("BTCUSD-OTC"),
        "CARDANO-OTC": generateAccuracy("CARDANO-OTC"),
        "TRON-OTC": generateAccuracy("TRON-OTC"),
      }

      setAssetAccuracy(newAccuracy)
      localStorage.setItem("axecash_asset_accuracy", JSON.stringify(newAccuracy))
      localStorage.setItem("axecash_accuracy_timestamp", Date.now().toString())

      setTimeout(
        () => {
          updateAccuracy()
        },
        60 * 60 * 1000,
      )
    }

    initializeAccuracy()
  }, [])

  const fetchBalance = async () => {
    try {
      setIsLoadingBalance(true)

      console.log("[v0] Fetching real-time balance from MyBroker API...")

      const walletsResponse = await fetchWithTokenRefresh("/api/wallets", {
        method: "GET",
      })

      if (walletsResponse.ok) {
        const walletsData = await walletsResponse.json()
        console.log("[v0] Wallets API response:", walletsData)

        let totalBalance = 0

        if (Array.isArray(walletsData) && walletsData.length > 0) {
          // API returns array with single object: [{ balance, bonus, rollover_required, rollover_completed }]
          const wallet = walletsData[0]
          const realBalance = wallet.balance || 0
          const bonusBalance = wallet.bonus || 0
          totalBalance = realBalance + bonusBalance
          console.log("[v0] Found balance from API - Real:", realBalance, "Bonus:", bonusBalance)
        }

        console.log("[v0] Final extracted balance (Real + Bonus):", totalBalance)
        setUser({ balance: totalBalance })
      } else if (walletsResponse.status === 401) {
        console.error("[v0] Unauthorized - token may be invalid")
        setUser({ balance: 0 })
      } else {
        console.log("[v0] Failed to fetch balance, setting to 0")
        setUser({ balance: 0 })
      }
    } catch (error) {
      console.log("[v0] Error fetching balance:", error)
      setUser({ balance: 0 })
    } finally {
      setIsLoadingBalance(false)
    }
  }

  useEffect(() => {
    fetchBalance()
  }, [])

  useEffect(() => {
    const savedSignals = localStorage.getItem("axecash_signals_v1")
    if (savedSignals) {
      const parsed = JSON.parse(savedSignals)
      const limitedSignals = parsed.slice(0, 5)
      setSignals(
        limitedSignals.map((signal: any) => ({
          ...signal,
          startTime: new Date(signal.startTime),
          expireAt: new Date(signal.expireAt),
        })),
      )
    }
  }, [])

  useEffect(() => {
    if (signals.length > 0) {
      const signalsToSave = signals.slice(0, 5)
      localStorage.setItem("axecash_signals_v1", JSON.stringify(signalsToSave))
    }
  }, [signals])

  useEffect(() => {
    const interval = setInterval(() => {
      setSignals((prevSignals) => {
        const now = new Date(Date.now() + serverTimeOffset)
        const activeSignals = prevSignals.filter((signal) => signal.expireAt > now)

        // Só atualizar localStorage se realmente houve mudança
        if (activeSignals.length !== prevSignals.length) {
          try {
            localStorage.setItem("axecash_signals_v1", JSON.stringify(activeSignals))
          } catch (e) {
            console.error("[v0] localStorage error:", e)
          }
        }

        return activeSignals
      })
    }, 5000) // Aumentado de 1000ms para 5000ms = 5 segundos

    return () => clearInterval(interval)
  }, [serverTimeOffset])

  const fetchAvailableAssets = async () => {
    try {
      setIsLoadingAssets(true)
      const token = localStorage.getItem("mybroker_token")
      
      if (!token) {
        console.log("[v0] No token available - fetching assets from fallback")
        setAvailableAssets([])
        return
      }

      console.log("[v0] Fetching available assets from /api/available-assets...")

      // Fetch assets from the new endpoint that gets them from ZyroOption broker
      const response = await fetch("/api/available-assets", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (!response.ok) {
        throw new Error(`Failed to fetch assets: ${response.status}`)
      }

      const data = await response.json()
      console.log("[v0] Assets received from API:", data.assets)

      // Filtrar para mostrar somente os 6 ativos permitidos (3 OTC + 3 cripto),
      // preservando a ordem fixa.
      const ALLOWED_SYMBOLS = ["EURUSD-OTC", "GBPUSD-OTC", "USDJPY-OTC", "BTCUSD", "ETHUSD", "XRPUSD"]
      const apiAssets = Array.isArray(data.assets) ? data.assets : []
      const filtered = ALLOWED_SYMBOLS
        .map((sym) => apiAssets.find((a: any) => a.value === sym || a.symbol === sym))
        .filter(Boolean)

      setAvailableAssets(filtered as any[])

      // Auto-select primeiro ativo disponível
      if (filtered.length > 0) {
        const btcAsset = filtered.find((a: any) => a.value === "BTCUSD")
        const assetToSelect = btcAsset ? btcAsset.value : (filtered[0] as any).value
        console.log("[v0] Auto-selecting asset:", assetToSelect)
        setSelectedAsset(assetToSelect)
      } else {
        console.log("[v0] No allowed assets available from API - clearing selection")
        setSelectedAsset(null)
      }
    } catch (error) {
      console.error("[v0] Error fetching available assets:", error)
      setAvailableAssets([])
      setSelectedAsset(null)
    } finally {
      setIsLoadingAssets(false)
    }
  }

  useEffect(() => {
    fetchAvailableAssets()
  }, [userData])

  // Check and update daily signal count
  useEffect(() => {
    const today = new Date().toDateString()
    try {
      const storedData = localStorage.getItem("axecash_daily_signals")

      if (storedData) {
        const { date, count } = JSON.parse(storedData)
        if (date === today) {
          setDailySignalCount(count)
        } else {
          // New day, reset counter
          const newData = { date: today, count: 0 }
          localStorage.setItem("axecash_daily_signals", JSON.stringify(newData))
          setDailySignalCount(0)
        }
      } else {
        const newData = { date: today, count: 0 }
        localStorage.setItem("axecash_daily_signals", JSON.stringify(newData))
        setDailySignalCount(0)
      }
    } catch (e) {
      console.error("[v0] localStorage error:", e)
      setDailySignalCount(0)
    }
  }, [])

  const incrementSignalCount = () => {
    const today = new Date().toDateString()
    const newCount = dailySignalCount + 1
    localStorage.setItem("axecash_daily_signals", JSON.stringify({ date: today, count: newCount }))
    setDailySignalCount(newCount)
  }

  // Use dynamically loaded assets from the broker instead of hardcoded list
  const assets = availableAssets.length > 0
    ? availableAssets
    : [
        // Fallback com os 6 ativos permitidos (3 OTC + 3 cripto)
        { value: "EURUSD-OTC", label: "EUR/USD OTC", symbol: "EUR", isOTC: true },
        { value: "GBPUSD-OTC", label: "GBP/USD OTC", symbol: "GBP", isOTC: true },
        { value: "USDJPY-OTC", label: "USD/JPY OTC", symbol: "USD", isOTC: true },
        { value: "BTCUSD", label: "BTC/USD", symbol: "BTC" },
        { value: "ETHUSD", label: "ETH/USD", symbol: "ETH" },
        { value: "XRPUSD", label: "XRP/USD", symbol: "XRP" },
      ]

  const generateAccuracy = (assetValue: string): number => {
    // Find if this asset is OTC from the dynamic assets list
    const assetData = availableAssets.find((a) => a.value === assetValue)
    const isOTC = assetData?.isOTC || false
    
    // High accuracy assets (most reliable signals)
    const highAssertivityAssets = ["BTCUSD", "ETHUSD"]
    const isHighAssertivity = highAssertivityAssets.includes(assetValue)

    if (isHighAssertivity) {
      return Math.floor(Math.random() * 4) + 95 // Random between 95 and 98
    } else if (isOTC) {
      return Math.floor(Math.random() * 7) + 90 // Random between 90 and 96
    } else {
      return Math.floor(Math.random() * 6) + 80 // Random between 80 and 85
    }
  }

  useEffect(() => {
    const syncServerTime = async () => {
      try {
        const clientTime = Date.now()
        const response = await fetch("/api/server-time")
        const data = await response.json()
        const serverTime = data.serverTime
        const offset = serverTime - clientTime
        setServerTimeOffset(offset)
        console.log("[v0] Server time synced - Offset:", offset, "ms")
      } catch (error) {
        console.error("[v0] Failed to sync server time:", error)
      }
    }

    syncServerTime()
  }, [])

  const generateSignal = () => {
    console.log("[v0] Attempting to generate signal with balance:", user.balance)

    // Validate selected asset
    if (!selectedAsset) {
      console.log("[v0] Signal generation blocked - no asset selected (still loading)")
      return
    }

    if (user.balance <= 0) {
      console.log("[v0] Signal generation blocked - insufficient balance")
      setShowInsufficientBalanceModal(true)
      return
    }

    const isVip = user.balance >= 300
    const FREE_USER_DAILY_LIMIT = 2

    if (!isVip && dailySignalCount >= FREE_USER_DAILY_LIMIT) {
      console.log("[v0] Signal generation blocked - free user daily limit reached")
      setShowVipLimitModal(true)
      return
    }

    const hasActiveSignal = signals.some((signal) => signal.status === "PENDENTE")
    if (hasActiveSignal) {
      console.log("[v0] Signal generation blocked - active signal exists")
      return
    }

    const forceEnabled = localStorage.getItem("admin_force_signals_enabled")
    const isForceEnabled = forceEnabled ? JSON.parse(forceEnabled) : false

    if (isForceEnabled) {
      const queueData = localStorage.getItem("axecash_forced_signals_queue")
      if (queueData) {
        const queue = JSON.parse(queueData)
        if (queue.length > 0) {
          console.log("[v0] Using forced signal from queue")
          setIsGenerating(true)

          setTimeout(() => {
            const forcedSignal = queue[0]
            const remainingQueue = queue.slice(1)

            localStorage.setItem("axecash_forced_signals_queue", JSON.stringify(remainingQueue))

            let startTime: Date
            if (forcedSignal.time) {
              const [hours, minutes] = forcedSignal.time.split(":").map(Number)
              startTime = new Date(Date.now() + serverTimeOffset)
              startTime.setHours(hours, minutes, 0, 0)
              if (startTime < new Date(Date.now() + serverTimeOffset)) {
                startTime.setDate(startTime.getDate() + 1)
              }
            } else {
              const serverNow = new Date(Date.now() + serverTimeOffset)
              startTime = new Date(serverNow)
              startTime.setSeconds(0, 0)
              startTime.setMinutes(startTime.getMinutes() + 2)
            }
            const expireAt = new Date(startTime.getTime() + 60000)

            const newSignal: Signal = {
              id: Date.now().toString(),
              time: startTime.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
              asset: forcedSignal.asset,
              action: forcedSignal.action,
              expiration: "1M",
              status: "PENDENTE",
              startTime,
              expireAt,
            }

            setSignals((prev) => {
              const updatedSignals = [newSignal, ...prev]
              return updatedSignals.slice(0, 5)
            })
            setIsGenerating(false)
            incrementSignalCount()
          }, 1000)
          return
        }
      }
    }

    console.log("[v0] Generating normal random signal...")
    setIsGenerating(true)

    setTimeout(() => {
      const selectedAssetData = assets.find((asset) => asset.value === selectedAsset)
      const action = Math.random() > 0.5 ? "COMPRA" : "VENDA"

      const serverNow = new Date(Date.now() + serverTimeOffset)
      const startTime = new Date(serverNow)
      startTime.setSeconds(0, 0)
      startTime.setMinutes(startTime.getMinutes() + 2)

      const expireAt = new Date(startTime.getTime() + 60000)

      console.log(
        "[v0] Signal generated with server time - Start:",
        startTime.toISOString(),
        "Expire:",
        expireAt.toISOString(),
      )

      const newSignal: Signal = {
        id: Date.now().toString(),
        time: startTime.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
        asset: selectedAssetData?.label || "BTC/USDT",
        action,
        expiration: "1M",
        status: "PENDENTE",
        startTime,
        expireAt,
      }

      setSignals((prev) => {
        const updatedSignals = [newSignal, ...prev]
        return updatedSignals.slice(0, 5)
      })
      setIsGenerating(false)
      incrementSignalCount()
    }, 1000)
  }

  const handleDeposit = () => {
    setShowInsufficientBalanceModal(false)
    console.log("Redirecting to deposit...")
  }

  const handleDisconnect = () => {
    localStorage.removeItem("mybroker_token")
    window.location.href = "/"
  }

  const currentSignal = signals.find((signal) => signal.status === "PENDENTE") || null

  const handleTradeExecuted = (trade: {
    id: string
    symbol: string
    amount: number
    direction: string
    result?: string
    profit?: number
  }) => {
    console.log("[v0] ===== TRADE EXECUTED =====")
    console.log("[v0] Trade data received:", JSON.stringify(trade, null, 2))

    const newTrade: Trade = {
      id: trade.id,
      symbol: trade.symbol,
      amount: trade.amount,
      direction: trade.direction,
      status: "PENDING",
      createdAt: new Date().toISOString(),
      result: trade.result || "pending",
      profit: trade.profit || 0,
      pnl: trade.profit || 0,
      created_at: new Date().toISOString(),
      closed_at: new Date().toISOString(),
    }

    console.log("[v0] New trade object created:", JSON.stringify(newTrade, null, 2))

    setTradeHistory((prev) => {
      const updated = [newTrade, ...prev]
      console.log("[v0] Trade history after adding new trade:", JSON.stringify(updated, null, 2))
      return updated
    })

    fetchBalance()
  }

  const handleTradeResult = (tradeId: string, result: { result: string; pnl: number }) => {
    console.log("[v0] ===== TRADE RESULT RECEIVED =====")
    console.log(`[v0] Trade ID: ${tradeId}`)
    console.log(`[v0] Result data:`, JSON.stringify(result, null, 2))

    setTradeHistory((prev) => {
      console.log(`[v0] Current trade history before update:`, JSON.stringify(prev, null, 2))

      const updated = prev.map((trade) =>
        trade.id === tradeId
          ? {
              ...trade,
              result: result.result,
              pnl: result.pnl,
              profit: result.pnl,
              status: "COMPLETED",
              closed_at: new Date().toISOString(),
            }
          : trade,
      )

      console.log(`[v0] Trade history after update:`, JSON.stringify(updated, null, 2))
      return updated
    })

    fetchBalance()
  }

  const hasActiveSignal = signals.some((signal) => signal.status === "PENDENTE")
  const canGenerateSignal = !isLoadingBalance && user.balance > 0 && !hasActiveSignal && !isGenerating

  const isVip = user.balance >= 300 // Alterado valor mínimo VIP de 1000 para 300

  const activeTrade = (() => {
    const pendingTrade = tradeHistory.find((trade) => trade.status === "PENDING")
    if (!pendingTrade) return null

    return {
      id: pendingTrade.id,
      symbol: pendingTrade.symbol,
      direction: pendingTrade.direction,
      amount: pendingTrade.amount,
      openTime: pendingTrade.createdAt,
    }
  })()

  // Fetch user data
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const token = localStorage.getItem("mybroker_token")
        if (!token) return

        const userId = localStorage.getItem("mybroker_user_id")
        const headers: Record<string, string> = {
          "api-token": token,
        }
        if (userId) {
          headers["x-user-id"] = userId
        }

        const response = await fetch("/api/user-data", {
          headers,
        })

        if (response.ok) {
          const data = await response.json()
          setUserData(data)
          console.log("[v0] User data loaded in sinais:", data)
        }
      } catch (error) {
        console.error("[v0] Error fetching user data:", error)
      }
    }

    fetchUserData()
  }, [])

  // Check Safety Pro status
  useEffect(() => {
    const checkSafetyProStatus = async () => {
      if (!userData?.email) {
        setIsCheckingSafetyPro(false)
        return
      }

      try {
        const response = await fetch(`/api/user/safety-pro?email=${encodeURIComponent(userData.email)}`)
        const data = await response.json()
        setHasSafetyPro(data.hasSafetyPro === true)
      } catch (error) {
        console.error("[v0] Error checking Safety Pro status:", error)
        setHasSafetyPro(false)
      } finally {
        setIsCheckingSafetyPro(false)
      }
    }

    if (userData?.email) {
      checkSafetyProStatus()
    }
  }, [userData])

  return (
    <div className="min-h-screen bg-[#0a1628] text-white p-4 pb-24 lg:pb-4">
      <SignalAnalysisOverlay 
        isVisible={isGenerating} 
        onComplete={() => setIsGenerating(false)}
      />
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center justify-start pt-2 pb-4">
          <Link href="/">
            <Button
              variant="outline"
              className="bg-transparent border border-white/20 text-white hover:bg-white hover:text-black px-6 py-3 rounded-xl flex items-center gap-2 text-base font-medium transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              <ArrowLeft className="w-5 h-5" />
              Voltar ao Início
            </Button>
          </Link>
        </div>

        {!isLoadingBalance && user.balance <= 0 && (
          <Alert className="border-red-500 bg-red-500/10">
            <AlertDescription className="text-red-400">
              Saldo insuficiente para gerar sinal. Faça um depósito para continuar.
            </AlertDescription>
          </Alert>
        )}

        {isLoadingBalance && (
          <Alert className="border-blue-500 bg-blue-500/10">
            <AlertDescription className="text-blue-400">Carregando informações da conta...</AlertDescription>
          </Alert>
        )}

        {isLoadingAssets && (
          <Alert className="border-blue-500 bg-blue-500/10">
            <AlertDescription className="text-blue-400">Carregando ativos disponíveis...</AlertDescription>
          </Alert>
        )}

        {!isLoadingAssets && availableAssets.length === 0 && (
          <Alert className="border-yellow-500 bg-yellow-500/10">
            <AlertDescription className="text-yellow-400">
              Nenhum ativo disponível no momento. Tente novamente mais tarde.
            </AlertDescription>
          </Alert>
        )}

        <div className="bg-[#0f1b2e] border border-gray-700 rounded-lg p-4 md:p-6 -mx-3 md:mx-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 md:w-12 md:h-12 bg-green-500/20 rounded-lg flex items-center justify-center">
                <Wallet className="w-5 h-5 md:w-6 md:h-6 text-green-400" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <div className="text-xs md:text-sm text-gray-400">Saldo Real</div>
                  {!isLoadingBalance &&
                    (isVip ? (
                      <div className="flex items-center gap-1.5 bg-yellow-500/20 border border-yellow-500/40 rounded-full px-2 py-0.5">
                        <Star className="w-3 h-3 md:w-4 md:h-4 text-yellow-400 fill-yellow-400" />
                        <span className="text-xs font-bold text-yellow-400">VIP</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <div className="flex items-center gap-1 bg-gray-600/20 border border-gray-500/40 rounded-full px-2 py-0.5">
                          <Lock className="w-3 h-3 text-gray-400" />
                          <span className="text-xs font-semibold text-gray-400">FREE</span>
                        </div>
                        {user.balance > 0 && (
                          <div className="flex items-center gap-1 bg-purple-500/10 border border-purple-500/30 rounded-full px-2 py-0.5">
                            <span className="text-xs font-semibold text-purple-400">
                              {dailySignalCount}/2 sinais hoje
                            </span>
                          </div>
                        )}
                      </div>
                    ))}
                </div>
                <div className="flex items-center gap-2">
                  <div className="text-lg md:text-2xl font-bold text-white">
                    {isLoadingBalance ? (
                      <span className="text-gray-400">Carregando...</span>
                    ) : (
                      `R$ ${user.balance.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                    )}
                  </div>
                  <button
                    onClick={fetchBalance}
                    disabled={isLoadingBalance}
                    className="p-1.5 rounded-lg bg-green-500/10 hover:bg-green-500/20 border border-green-500/30 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed group"
                    title="Atualizar saldo"
                  >
                    <RefreshCw
                      className={`w-4 h-4 text-green-400 ${isLoadingBalance ? "animate-spin" : "group-hover:rotate-180 transition-transform duration-500"}`}
                    />
                  </button>
                </div>
              </div>
            </div>

            <Button
              onClick={handleDisconnect}
              variant="outline"
              className="border-red-500/50 text-red-400 hover:bg-red-500/10 hover:text-red-300 hover:border-red-500 transition-all duration-200 hidden md:flex items-center gap-2 bg-transparent"
            >
              <LogOut className="w-4 h-4" />
              Desconectar Conta
            </Button>

            <Button
              onClick={handleDisconnect}
              variant="outline"
              size="icon"
              className="border-red-500/50 text-red-400 hover:bg-red-500/10 hover:text-red-300 hover:border-red-500 transition-all duration-200 md:hidden bg-transparent"
            >
              <LogOut className="w-5 h-5" />
            </Button>
          </div>
        </div>

<SignalBoard
  user={user}
  selectedAsset={selectedAsset}
  setSelectedAsset={setSelectedAsset}
  assets={assets}
  generateSignal={generateSignal}
  canGenerateSignal={canGenerateSignal}
  isGenerating={isGenerating}
  signals={signals}
  assetAccuracy={assetAccuracy}
  onSignalReady={() => {
    if (autoExecuteEnabled && user.balance >= 500) {
      setTriggerAutoExecute(true)
    }
  }}
  />

        <TradeExecutor 
          currentSignal={currentSignal} 
          userBalance={user.balance} 
          autoExecuteEnabled={autoExecuteEnabled}
          triggerAutoExecute={triggerAutoExecute}
          onAutoExecuteChange={setAutoExecuteEnabled}
          onAutoExecuteTriggered={() => setTriggerAutoExecute(false)}
          onTradeExecuted={handleTradeExecuted} 
        />

        {!isCheckingSafetyPro &&
          (hasSafetyPro ? (
            <SafetyProActiveCard userEmail={userData?.email} />
          ) : (
            <div
              onClick={() => setShowSafetyProModal(true)}
              className="cursor-pointer bg-gradient-to-r from-purple-900/30 to-blue-900/30 border border-purple-500/30 rounded-2xl p-4 sm:p-6 hover:from-purple-900/40 hover:to-blue-900/40 transition-all duration-300 group"
            >
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl flex items-center justify-center shrink-0">
                  <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
                    <span className="text-purple-600 font-bold text-lg">S</span>
                  </div>
                </div>

                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-xl font-bold text-white">Safety Pro</h3>
                    <span className="text-xs bg-purple-600/20 text-purple-300 px-2 py-1 rounded-full border border-purple-700/50 animate-pulse">
                      Recomendado
                    </span>
                  </div>
                  <p className="text-gray-300 text-sm leading-relaxed">
                    Camada de proteção estratégica para minimizar riscos em até 99% e otimizar suas operações
                  </p>
                  <p className="text-purple-400 text-xs mt-2 font-medium group-hover:text-purple-300 transition-colors">
                    Clique para saber mais →
                  </p>
                </div>
              </div>
            </div>
          ))}

        {/* Safety Pro Modal */}
        {showSafetyProModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4" aria-modal="true" role="dialog">
            <div className="absolute inset-0 bg-black/60" onClick={() => setShowSafetyProModal(false)} />
            <div className="relative z-10 w-full max-w-sm sm:max-w-2xl lg:max-w-3xl rounded-2xl border border-[#283046] bg-[#0b1426] text-white shadow-2xl max-h-[90vh] flex flex-col">
              <div className="flex items-center justify-between px-4 sm:px-5 py-3 sm:py-4 border-b border-[#283046] shrink-0">
                <h2 className="text-lg sm:text-xl font-semibold">Safety Pro</h2>
                <button
                  aria-label="Fechar"
                  onClick={() => setShowSafetyProModal(false)}
                  className="p-2 rounded-lg hover:bg-white/5"
                >
                  <X className="w-5 h-5 text-gray-300" />
                </button>
              </div>

              <div className="p-4 sm:p-5 space-y-4 sm:space-y-6 overflow-y-auto flex-1">
                <SafetyProCopy />

                <div className="pt-2">
                  <button
                    onClick={() => {
                      window.open("https://pay.kirvano.com/bb40764a-a980-4667-be93-b4e0e6c344d3", "_blank")
                      setShowSafetyProModal(false)
                    }}
                    className="inline-flex items-center justify-center w-full gap-2 rounded-xl px-4 sm:px-5 py-3 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 transition-colors font-semibold text-sm sm:text-base text-white"
                  >
                    <ShoppingCart className="w-5 h-5" />
                    Comprar Safety Pro
                  </button>
                </div>

                <div className="rounded-xl border border-[#2a2f44] bg-[#0f1b2e] p-3 sm:p-4">
                  <h4 className="font-semibold mb-2 text-sm sm:text-base">O que você recebe</h4>
                  <ul className="list-disc pl-4 sm:pl-5 space-y-1 text-sm sm:text-base">
                    <li>Acesso vitalício ao módulo Safety Pro.</li>
                    <li>Atualizações de melhoria contínua.</li>
                    <li>Guias de configuração e melhores práticas de gestão.</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        <TradeHistory
          botRunning={false}
          trades={tradeHistory}
          activeTrade={activeTrade}
          onTradeResult={handleTradeResult}
        />
      </div>

      <InsufficientBalanceModal
        isOpen={showInsufficientBalanceModal}
        onClose={() => setShowInsufficientBalanceModal(false)}
        onDeposit={handleDeposit}
      />

      <AlertDialog open={showVipLimitModal} onOpenChange={setShowVipLimitModal}>
        <AlertDialogContent className="bg-slate-900 border border-purple-500/30 text-white max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-xl">
              <Star className="w-6 h-6 text-yellow-400 fill-yellow-400" />
              Limite de Sinais Atingido
            </AlertDialogTitle>
            <AlertDialogDescription className="text-gray-300 space-y-3 pt-2">
              <div className="text-base">
                Usuários gratuitos podem gerar até <span className="font-bold text-white">2 sinais por dia</span>.
              </div>
              <div className="bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border border-yellow-500/30 rounded-lg p-4 mt-4">
                <div className="flex items-start gap-3">
                  <Star className="w-5 h-5 text-yellow-400 fill-yellow-400 flex-shrink-0 mt-0.5" />
                  <div className="space-y-2">
                    <div className="font-semibold text-yellow-400">Torne-se VIP Gratuitamente!</div>
                    <div className="text-sm text-gray-200">
                      Para gerar sinais ilimitados por dia, você só precisa ter um saldo mínimo de{" "}
                      <span className="font-bold text-green-400">R$ 300,00</span> na sua conta.
                    </div>
                  </div>
                </div>
              </div>
              <div className="text-sm text-gray-400 mt-3">
                Faça um depósito agora e aproveite todos os benefícios VIP!
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-gray-700 hover:bg-gray-600 border-gray-600 text-white">
              Entendi
            </AlertDialogCancel>
            <AlertDialogAction
              className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white"
              onClick={() => {
                setShowVipLimitModal(false)
                window.open("https://zyrooption.com/register", "_blank")
              }}
            >
              Fazer Depósito
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Bottom Navigation */}
      <BottomNav />
    </div>
  )
}
