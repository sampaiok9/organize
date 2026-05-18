"use client"

import type React from "react"
import { X, ChevronDown, ShoppingCart } from "lucide-react" // Import X and Settings from lucide-react

import { useState, useEffect, useRef, useMemo, lazy, Suspense } from "react"
import { Home, TrendingUp, TrendingDown, BarChart3, Calculator, Eye, EyeOff, RefreshCw, Wallet, LogOut, Star, Lock } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"
const TradeHistory = lazy(() => import("@/components/TradeHistory"))
import OperationProgress from "@/components/operation-progress"
import { PixPaymentModal } from "@/components/pix-payment-modal" // Import PixPaymentModal
const SafetyProActiveCard = lazy(() => import("@/components/safety-pro-active-card").then(m => ({ default: m.SafetyProActiveCard })))
import { refreshAccessToken, isTokenExpired, getValidToken } from "@/lib/tokenRefresh"
import { BottomNav } from "@/components/bottom-nav"

interface Trade {
  id: string
  symbol: string
  amount: number
  status: string
  result?: string
  pnl?: number
  createdAt: string
  direction?: string
  closePrice?: string
  openPrice?: string
  openTime?: string
  closeTime?: string
  closeType?: string
  retorno?: number // Added for the update
  win_amount?: number // Added for the update
  valor?: number // Added for the update
  stake?: number // Added for the update
  entry_price?: number // Added for the update
  exit_price?: number // Added for the update
  payout_percentage?: number // Added for the update
  expires_at?: string // Added for the update
  closed_at?: string // Added for the update
  profit?: number // Added for the update
}

interface SymbolPrice {
  pair: string
  closePrice: number
  time: number
  openPrice: number
  highPrice: number
  lowPrice: number
}

interface UserData {
  id: string
  name: string
  email: string
  nickname: string
  country: string
  language: string
  active: boolean
}

interface WalletData {
  id: string
  balance: number
  currency: string
  type?: string
  bonus?: number
  demo_balance?: number // Added for the update
}

interface CalculatorResult {
  viability: string
  messages?: string[]
  pmax?: number
  payout?: number
  time_gain_minutes_range?: { min: number; max: number }
  time_loss_minutes_worst?: number
  sequence?: any[]
  martingaleFactor?: number // Added for the update
  nome?: string // Added for the update
  entrada_proporcional?: number
  protecoes?: number
  fator_martingale?: number
  capital_percentage?: number
  risk_percentage?: number
}

interface Algorithm {
  id: number
  name: string
  icon: any
  accuracy?: number
}

interface BotConfig {
  profitTarget: number
  lossTarget: number
  initialAmount: number
  martingaleCount: number
  martingaleFactor: number
}

const EXPIRATION_OPTIONS = [{ value: "01:00", label: "1 minuto", seconds: 60 }]

// Placeholder for SafetyProCopy component
const SafetyProCopy = () => (
  <div className="space-y-3 sm:space-y-4 text-gray-100">
    <h3 className="text-lg sm:text-xl font-bold">Safety Pro — Proteção inteligente para suas operações</h3>

    <p className="text-sm sm:text-base text-gray-200 leading-relaxed">
      O <strong>Safety Pro</strong> é uma camada de proteção estratégica desenvolvida pela APOLLO para minimizar riscos
      em até 99% e otimizar a execução das entradas dentro da plataforma.
    </p>

    <ul className="list-disc pl-4 sm:pl-5 space-y-2 text-sm sm:text-base">
      <li>
        <strong>Blindagem operacional:</strong> monitora condições do mercado e evita entradas em cenários
        desfavoráveis.
      </li>
      <li>
        <strong>Roteamento inteligente:</strong> pode direcionar primeiro para ambiente de simulação quando o contexto
        estiver volátil e retornar ao real quando houver maior convicção.
      </li>
      <li>
        <strong>Foco em consistência:</strong> prioriza momentos de maior qualidade de sinal, ajudando a suavizar a
        curva de resultados ao longo do tempo.
      </li>
    </ul>

    <div className="rounded-xl border border-[#2a2f44] bg-[#0f1b2e] p-3 sm:p-4">
      <h4 className="font-semibold mb-2 text-sm sm:text-base">Como isso te ajuda na prática?</h4>
      <ul className="list-disc pl-4 sm:pl-5 space-y-1 text-gray-200 text-sm sm:text-base">
        <li>Evita operar em movimentos claramente contra a direção do seu setup.</li>
        <li>Reduz ruídos em horários/condições mais voláteis.</li>
        <li>Auxilia a manter disciplina e gestão de risco.</li>
      </ul>
    </div>

    <div className="rounded-xl border border-[#2a2f44] bg-[#0f1b2e] p-3 sm:p-4">
      <h4 className="font-semibold mb-2 text-sm sm:text-base">Preço especial</h4>
      <p className="text-sm sm:text-base">
        <strong>12x de R$4,70 ou R$47 à vista.</strong> Acesso vitalício.
      </p>
    </div>
  </div>
)

export default function BotsPage() {
  const [demoBalance, setDemoBalance] = useState(0)
  const [realBalance, setRealBalance] = useState(0)
  const [bonusBalance, setBonusBalance] = useState(0)
  const [selectedBalanceType, setSelectedBalanceType] = useState<"DEMO" | "REAL">("REAL")
  const [trades, setTrades] = useState<Trade[]>([])
  const [currentPrice, setCurrentPrice] = useState<SymbolPrice | null>(null)
  const [wins, setWins] = useState(0)
  const [losses, setLosses] = useState(0)
  const [userData, setUserData] = useState<UserData | null>(null)
  const [wallets, setWallets] = useState<WalletData[]>([])
  const [apiToken, setApiToken] = useState<string>("")
  const [loading, setLoading] = useState(true)
  const [router] = useState(useRouter())
  const [profileImage, setProfileImage] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [showConfigModal, setShowConfigModal] = useState(false)
  const [selectedAlgorithm, setSelectedAlgorithm] = useState<string>("")
  const [botConfig, setBotConfig] = useState<BotConfig>({
    profitTarget: 10,
    lossTarget: 10,
    initialAmount: 5, // Changed default value from 1 to 5
    martingaleCount: 4,
    martingaleFactor: 2,
  })
  const [botRunning, setBotRunning] = useState(false)
  const [botStats, setBotStats] = useState({
    currentStreak: 0,
    totalProfit: 0,
    tradesCount: 0,
  })
  const [animationProgress, setAnimationProgress] = useState(0)

  const [cooldownActive, setCooldownActive] = useState(false)

  const botRunningRef = useRef(false)
  const timerWorkerRef = useRef<Worker | null>(null)
  const [activeTrade, setActiveTrade] = useState<Trade | null>(null)
  const [timeRemaining, setTimeRemaining] = useState<number>(0)
  const [tradeExpiration, setTradeExpiration] = useState<Date | null>(null)

  // Undeclared variables that need to be initialized
  const [priceHistory, setPriceHistory] = useState<number[]>([])
  const [assetPrices, setAssetPrices] = useState<Record<string, number>>({})

  // FIX: These were 'let' inside the component, causing them to be reinitialized
  // on every React render, which broke the bot's state tracking. Using refs
  // ensures persistence across renders.
  const isExecutingTradeRef = useRef(false)
  const currentTradeIdRef = useRef<string | null>(null)
  
  const [tradeHistory, setTradeHistory] = useState<Trade[]>([])
  
  // Calculate totalProfit from tradeHistory instead of maintaining a local variable
  // This ensures accuracy even after component re-renders
  const totalProfit = useMemo(() => {
    return tradeHistory.reduce((sum, trade) => {
      return sum + (Number(trade.pnl) || Number(trade.profit) || 0)
    }, 0)
  }, [tradeHistory])

  // Ref to always have the latest totalProfit value inside setInterval callbacks
  // Fixes stale closure bug where stop win/loss wasn't triggering
  const totalProfitRef = useRef(0)
  useEffect(() => {
    totalProfitRef.current = totalProfit
  }, [totalProfit])

  // Tracks when the current bot session started (for legacy logs).
  const sessionStartTimeRef = useRef<number | null>(null)

  // Set of trade IDs opened during the CURRENT session.
  // We track by ID instead of timestamp because `created_at` can come in
  // unreliable formats from the broker API. Each trade ID is added to this
  // set right after the broker confirms the open, and the set is cleared
  // every time the bot starts/stops.
  const sessionTradeIdsRef = useRef<Set<string>>(new Set())

  // Counter to force `sessionProfit` to recompute when the set changes.
  // Sets/refs don't trigger re-renders by themselves, so we bump this number
  // whenever a new trade ID is registered.
  const [sessionTradesVersion, setSessionTradesVersion] = useState(0)

  // Profit accumulated in the CURRENT session only.
  // Reduces over trades whose ID is in `sessionTradeIdsRef.current`.
  const sessionProfit = useMemo(() => {
    const ids = sessionTradeIdsRef.current
    if (!ids || ids.size === 0) return 0
    let total = 0
    const matched: Array<{ id: string; pnl: number }> = []
    for (const trade of tradeHistory) {
      if (!trade.id || !ids.has(trade.id)) continue
      const pnl = Number(trade.pnl ?? trade.profit ?? 0) || 0
      total += pnl
      matched.push({ id: String(trade.id), pnl })
    }
    console.log(
      "[v0] [SESSION_PROFIT] ids_in_session:", ids.size,
      "matched_in_history:", matched.length,
      "total:", total,
      "details:", matched,
    )
    return total
  }, [tradeHistory, sessionTradesVersion])

  // Cleanup the timer Worker when the component unmounts
  useEffect(() => {
    return () => {
      if (timerWorkerRef.current) {
        try {
          timerWorkerRef.current.postMessage({ type: "STOP" })
          timerWorkerRef.current.terminate()
        } catch {
          // Ignore - worker may already be terminated
        }
        timerWorkerRef.current = null
      }
    }
  }, [])

  // Ref to always have the latest botConfig value inside setInterval callbacks
  // Fixes stale closure bug where setInterval captures old config values (target = 0)
  const botConfigRef = useRef<BotConfig>({
    profitTarget: 10,
    lossTarget: 10,
    initialAmount: 5,
    martingaleCount: 4,
    martingaleFactor: 2,
  })
  useEffect(() => {
    botConfigRef.current = botConfig
  }, [botConfig])

  let currentAmount = botConfig.initialAmount
  let tradesCount = 0
  const [showExpirationDropdown, setShowExpirationDropdown] = useState(false)
  const [showEmail, setShowEmail] = useState(false)
  const [isLoadingBalance, setIsLoadingBalance] = useState(false)
  const [isVip, setIsVip] = useState(false)
  const [dailySignalCount, setDailySignalCount] = useState(0)
  const [selectedExpiration, setSelectedExpiration] = useState("01:00") // Default value
  const [showInsufficientBalancePopup, setShowInsufficientBalancePopup] = useState(false)

  const [balancePopupType, setBalancePopupType] = useState<"zero" | "insufficient" | null>(null)

  const [showPixPayment, setShowPixPayment] = useState(false)

  const [hasSafetyPro, setHasSafetyPro] = useState(false)
  const [checkingSafetyPro, setCheckingSafetyPro] = useState(true)

  // Lista fixa dos 6 ativos permitidos no bot (3 OTC + 3 cripto).
  // Usada tanto como fallback quanto como filtro: somente estes símbolos
  // serão considerados, mesmo que a API retorne mais.
  const ALLOWED_SYMBOLS = ["EURUSD-OTC", "GBPUSD-OTC", "USDJPY-OTC", "BTCUSD", "ETHUSD", "XRPUSD"]
  const FALLBACK_ASSETS: Array<{ symbol: string; isOTC: boolean }> = [
    { symbol: "EURUSD-OTC", isOTC: true },
    { symbol: "GBPUSD-OTC", isOTC: true },
    { symbol: "USDJPY-OTC", isOTC: true },
    { symbol: "BTCUSD", isOTC: false },
    { symbol: "ETHUSD", isOTC: false },
    { symbol: "XRPUSD", isOTC: false },
  ]

  // Gera ícone visual baseado no símbolo do ativo (estilo coerente sem hardcode)
  const buildAssetIcon = (symbol: string, isOTC: boolean) => {
    const upper = symbol.toUpperCase()
    // Ícones especiais para criptos conhecidas
    const specialIcons: Record<string, { gradient: string; label: string; size: string }> = {
      BTCUSD: { gradient: "from-orange-500 to-yellow-600", label: "₿", size: "text-lg" },
      ETHUSD: { gradient: "from-gray-700 to-gray-900", label: "Ξ", size: "text-lg" },
      XRPUSD: { gradient: "from-blue-400 to-blue-600", label: "XRP", size: "text-lg" },
      SOLUSD: { gradient: "from-purple-500 to-pink-500", label: "SOL", size: "text-lg" },
      BNBUSD: { gradient: "from-yellow-400 to-yellow-600", label: "BNB", size: "text-lg" },
      ADAUSD: { gradient: "from-cyan-500 to-blue-500", label: "ADA", size: "text-lg" },
    }
    const special = specialIcons[upper]
    if (special) {
      return (
        <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${special.gradient} flex items-center justify-center`}>
          <span className={`text-white font-bold ${special.size}`}>{special.label}</span>
        </div>
      )
    }
    // Forex e OTC: usa primeiras 3 letras
    const label = upper.replace(/[-_]/g, "").slice(0, 3)
    const gradient = isOTC
      ? "from-blue-600 to-indigo-700"
      : "from-emerald-500 to-teal-600"
    return (
      <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${gradient} flex items-center justify-center`}>
        <span className="text-white font-bold text-sm">{label}</span>
      </div>
    )
  }

  // Constrói o nome bonitinho do ativo (ex: "EURUSD-OTC" -> "EUR/USD-OTC")
  const buildAssetName = (symbol: string, isOTC: boolean) => {
    const upper = symbol.toUpperCase()
    // Se já tem barra, retorna como está
    if (upper.includes("/")) return upper
    // Remove sufixo OTC para tratar
    const clean = upper.replace(/-OTC$/i, "").replace(/_OTC$/i, "")
    // Tenta separar par 6 letras (forex)
    if (clean.length === 6) {
      const formatted = `${clean.slice(0, 3)}/${clean.slice(3, 6)}`
      return isOTC ? `${formatted}-OTC` : formatted
    }
    return symbol
  }

  // Estado dinâmico: ativos disponíveis vindos da API da corretora
  const [brokerAssets, setBrokerAssets] = useState<Array<{ symbol: string; isOTC: boolean }> | null>(null)

  // Busca os ativos da corretora ao carregar a página
  useEffect(() => {
    if (typeof window === "undefined") return

    let aborted = false
    const fetchBrokerAssets = async () => {
      try {
        const token = localStorage.getItem("mybroker_token")
        if (!token) {
          if (!aborted) setBrokerAssets(FALLBACK_ASSETS)
          return
        }
        const response = await fetch("/api/available-assets", {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        })
        if (!response.ok) {
          console.warn("[v0] Falha ao buscar ativos da corretora, usando fallback")
          if (!aborted) setBrokerAssets(FALLBACK_ASSETS)
          return
        }
        const data = await response.json()
        const list = Array.isArray(data?.assets) ? data.assets : []
        if (list.length === 0) {
          if (!aborted) setBrokerAssets(FALLBACK_ASSETS)
          return
        }
        const normalized = list
          .map((a: any) => {
            const symbol = String(a.symbol || a.value || "")
            // Detecta OTC pelo sufixo do símbolo OU pelo flag isOTC OU pela category
            const isOTC =
              /-OTC$/i.test(symbol) ||
              /_OTC$/i.test(symbol) ||
              a.isOTC === true ||
              String(a.category || "").toLowerCase() === "otc"
            return { symbol, isOTC }
          })
          .filter((a: any) => a.symbol && ALLOWED_SYMBOLS.includes(a.symbol))

        // Garante a ordem fixa dos 6 ativos
        const ordered = ALLOWED_SYMBOLS
          .map((sym) => normalized.find((n: any) => n.symbol === sym) || FALLBACK_ASSETS.find((f) => f.symbol === sym))
          .filter(Boolean) as Array<{ symbol: string; isOTC: boolean }>

        if (!aborted) {
          console.log("[v0] Ativos carregados da corretora:", ordered.length)
          setBrokerAssets(ordered.length > 0 ? ordered : FALLBACK_ASSETS)
        }
      } catch (err) {
        console.warn("[v0] Erro ao buscar ativos da corretora:", err)
        if (!aborted) setBrokerAssets(FALLBACK_ASSETS)
      }
    }

    fetchBrokerAssets()
    return () => {
      aborted = true
    }
  }, [])

  // availableAssets é derivado dos ativos vindos da API
  const availableAssets = useMemo(() => {
    const source = brokerAssets ?? FALLBACK_ASSETS
    return source.map((a) => ({
      symbol: a.symbol,
      name: buildAssetName(a.symbol, a.isOTC),
      icon: buildAssetIcon(a.symbol, a.isOTC),
      fullName: buildAssetName(a.symbol, a.isOTC),
      isOTC: a.isOTC,
    }))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [brokerAssets])

  const getEnabledAssetsFromStorage = () => {
    const savedConfig = localStorage.getItem("admin_bot_assets_config")
    const allSymbols = (brokerAssets ?? FALLBACK_ASSETS).map((a) => a.symbol)
    if (savedConfig) {
      const config = JSON.parse(savedConfig)
      const enabledSymbols = config
        .filter((asset: any) => asset.enabled)
        .map((asset: any) => asset.symbol)
        .filter((symbol: string) => allSymbols.includes(symbol))
      return enabledSymbols.length > 0 ? enabledSymbols : allSymbols
    }
    return allSymbols
  }

  const [enabledAssets, setEnabledAssets] = useState<string[]>(() =>
    FALLBACK_ASSETS.map((a) => a.symbol),
  )

  // Quando a lista de ativos da corretora chega, atualiza enabledAssets
  useEffect(() => {
    if (!brokerAssets) return
    setEnabledAssets((prev) => {
      // Mantém apenas os que ainda existem na corretora
      const allSymbols = brokerAssets.map((a) => a.symbol)
      const filtered = prev.filter((s) => allSymbols.includes(s))
      // Se nenhum dos antigos sobreviveu, ativa todos
      return filtered.length > 0 ? filtered : allSymbols
    })
  }, [brokerAssets])

  const filteredAssets = useMemo(
    () => availableAssets.filter((asset) => enabledAssets.includes(asset.symbol)),
    [availableAssets, enabledAssets],
  )

  const [selectedAsset, setSelectedAsset] = useState(filteredAssets[0]?.symbol || "BTCUSD")

  const availableAlgorithms: Algorithm[] = [
    {
      id: 1,
      name: "Sigma",
      icon: (
        <svg
          viewBox="0 0 24 24"
          className="w-10 h-10 text-purple-500"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <path d="M12 2l8 4.5v9L12 20l-8-4.5v-9L12 2z" />
          <path d="M12 11l8-4.5M12 11v9M12 11L4 6.5" />
        </svg>
      ),
    },
    {
      id: 2,
      name: "Neural",
      icon: (
        <svg
          viewBox="0 0 24 24"
          className="w-10 h-10 text-purple-500"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <path d="M12 4c-2 0-3.5 1.5-3.5 3.5 0 1 .5 2 1.2 2.5C8.5 10.5 7 12 7 14c0 2 1.5 3.5 3.5 3.5.5 0 1-.1 1.5-.3v2.8M12 4c2 0 3.5 1.5 3.5 3.5 0 1-.5 2-1.2 2.5 1.2.5 2.7 2 2.7 4 0 2-1.5 3.5-3.5 3.5-.5 0-1-.1-1.5-.3" />
          <circle cx="9" cy="8" r="1" />
          <circle cx="15" cy="8" r="1" />
          <circle cx="8" cy="13" r="1" />
          <circle cx="16" cy="13" r="1" />
          <circle cx="10" cy="16" r="1" />
          <circle cx="14" cy="16" r="1" />
        </svg>
      ),
    },
    {
      id: 3,
      name: "Infinity",
      icon: (
        <svg
          viewBox="0 0 24 24"
          className="w-10 h-10 text-purple-500"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M12 12c-2-2.5-4-4-6-4-2.5 0-4 2-4 4s1.5 4 4 4c2 0 4-1.5 6-4zm0 0c2 2.5 4 4 6 4 2.5 0 4-2 4-4s-1.5-4-4-4c-2 0-4 1.5-6 4z" />
        </svg>
      ),
    },
    {
      id: 4,
      name: "Orion",
      icon: (
        <svg
          viewBox="0 0 24 24"
          className="w-10 h-10 text-purple-500"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <path d="M12 2v4M12 18v4M2 12h4M18 12h4" />
          <path d="M12 8l2 4-2 4-2-4 2-4z" />
          <circle cx="12" cy="12" r="1" fill="currentColor" />
        </svg>
      ),
    },
  ]

  const [showCalculatorModal, setShowCalculatorModal] = useState(false)
  const [calculatorData, setCalculatorData] = useState({
    capital: 20,
    meta_ganho_dia: 2, // 10% of 20
    meta_perda_dia: 2, // 10% of 20
    asset: "BTCUSD",
    stake_minimo: 1,
  })
  const [calculatorResults, setCalculatorResults] = useState<CalculatorResult | null>(null)
  const [isCalculating, setIsCalculating] = useState(false)

  const [showGoalPopup, setShowGoalPopup] = useState(false)
  const [goalPopupType, setGoalPopupType] = useState<"profit" | "loss">("profit")
  const [goalPopupAmount, setGoalPopupAmount] = useState(0)
  const [finalProfit, setFinalProfit] = useState<number | null>(null) // Store the final frozen profit value

  // Removed duplicate showInsufficientBalancePopup state as it's declared above
  // const [showInsufficientBalancePopup, setShowInsufficientBalancePopup] = useState(false)

  const [algorithmAccuracies, setAlgorithmAccuracies] = useState<{ [key: string]: number }>({})

  const [operationStep, setOperationStep] = useState<"connection" | "execution" | "result">("connection")

  // ====== WATCHDOG: monitora sessionProfit e dispara popup quando atinge meta/stop ======
  // Usa rastreio por ID (sessionTradeIdsRef) ao invés de timestamp para evitar
  // problemas com formatos inconsistentes de `created_at`.
  useEffect(() => {
    if (!botRunningRef.current) return
    if (sessionTradeIdsRef.current.size === 0) return // sessão sem trades ainda
    if (showGoalPopup) return

    const cfg = botConfigRef.current
    if (!cfg) return

    console.log(
      "[v0] [WATCHDOG] check =>",
      "sessionProfit:", sessionProfit,
      "| profitTarget:", cfg.profitTarget,
      "| lossTarget:", cfg.lossTarget,
      "| ids_count:", sessionTradeIdsRef.current.size,
      "| reachedWin?", cfg.profitTarget > 0 && sessionProfit >= cfg.profitTarget,
      "| reachedLoss?", cfg.lossTarget > 0 && sessionProfit <= -cfg.lossTarget,
    )

    const stopBotState = () => {
      setBotRunning(false)
      botRunningRef.current = false
      sessionStartTimeRef.current = null
      sessionTradeIdsRef.current = new Set()
      setActiveTrade(null)
      setTradeExpiration(null)
      setOperationStep("connection")
      if (timerWorkerRef.current) {
        try {
          timerWorkerRef.current.postMessage({ type: "STOP" })
          timerWorkerRef.current.terminate()
        } catch {}
        timerWorkerRef.current = null
      }
    }

    if (cfg.lossTarget > 0 && sessionProfit <= -cfg.lossTarget) {
      console.log("[v0] [WATCHDOG] STOP LOSS atingido! sessionProfit:", sessionProfit)
      setGoalPopupType("loss")
      setGoalPopupAmount(Math.abs(sessionProfit))
      setFinalProfit(sessionProfit)
      setShowGoalPopup(true)
      stopBotState()
      return
    }

    if (cfg.profitTarget > 0 && sessionProfit >= cfg.profitTarget) {
      console.log("[v0] [WATCHDOG] STOP WIN atingido! sessionProfit:", sessionProfit)
      setGoalPopupType("profit")
      setGoalPopupAmount(sessionProfit)
      setFinalProfit(sessionProfit)
      setShowGoalPopup(true)
      stopBotState()
    }
  }, [sessionProfit, showGoalPopup])

  const audioRef = useRef<HTMLAudioElement | null>(null)

  // Added state for Safety Pro modal
  const [showSafetyProModal, setShowSafetyProModal] = useState(false)

  // Added state for Upgrade popup
  const [showUpgradePopup, setShowUpgradePopup] = useState(false)

  // Reset finalProfit when popup closes or bot starts again
  useEffect(() => {
    if (!showGoalPopup && !botRunning) {
      setFinalProfit(null)
    }
  }, [showGoalPopup, botRunning])

  useEffect(() => {
    const checkSafetyProStatus = async () => {
      // Wait for userData to be loaded
      if (!userData?.email) {
        console.log("[v0] No user email found yet, waiting for userData...")
        return
      }

      try {
        const userEmail = userData.email
        console.log("[v0] Checking Safety Pro for email:", userEmail)

        const response = await fetch(`/api/user/safety-pro?email=${encodeURIComponent(userEmail)}`)
        if (response.ok) {
          const data = await response.json()
          console.log("[v0] Safety Pro API response:", data)
          setHasSafetyPro(data.hasSafetyPro)
        } else {
          console.log("[v0] Safety Pro API error:", response.status)
        }
      } catch (error) {
        console.error("[v0] Error checking Safety Pro status:", error)
      } finally {
        setCheckingSafetyPro(false)
      }
    }

    checkSafetyProStatus()
  }, [userData]) // Run when userData changes

  useEffect(() => {
    const fetchEnabledAssets = async () => {
      try {
        // Only apply restrictions if userData has assetRestrictions defined (not null)
        if (userData?.assetRestrictions !== null && userData?.assetRestrictions !== undefined) {
          console.log("[v0] User restrictions from userData:", userData.assetRestrictions)

          // Filter availableAssets based on restrictions
          const filtered = availableAssets.filter((asset) => {
            const symbol = asset.symbol.toLowerCase()
            if (symbol.includes("otc")) {
              return userData.assetRestrictions.otc_enabled
            } else if (symbol.includes("forex") || symbol.includes("btcusd") || symbol.includes("ethusd") || symbol.includes("xrpusd") || symbol.match(/^[A-Z]{3}[A-Z]{3}$/)) {
              return userData.assetRestrictions.forex_enabled
            } else if (symbol.includes("crypto")) {
              return userData.assetRestrictions.crypto_enabled
            }
            return true
          })

          const enabledSymbols = filtered.map((a) => a.symbol)
          setEnabledAssets(enabledSymbols)
          console.log("[v0] Enabled assets after restrictions:", enabledSymbols)
          return
        }

        // No restrictions - show all assets
        console.log("[v0] No restrictions for user - showing all assets")
        const allSymbols = availableAssets.map((a) => a.symbol)
        setEnabledAssets(allSymbols)
      } catch (error) {
        console.error("[v0] Error fetching enabled assets:", error)
      }
    }

    fetchEnabledAssets()
    // Only refresh when userData changes, not continuously
  }, [userData])

  useEffect(() => {
    if (selectedAsset && !enabledAssets.includes(selectedAsset)) {
      const firstEnabled = enabledAssets[0]
      if (firstEnabled) {
        setSelectedAsset(firstEnabled)
        console.log("[v0] Selected asset was disabled, switching to:", firstEnabled)
      }
    }
  }, [enabledAssets, selectedAsset])

  const removeLeadingZeros = (value: string): string => {
    // Handle empty string or just zeros
    if (!value || value === "0" || value === "") return value

    // Remove leading zeros but keep at least one digit
    const cleaned = value.replace(/^0+(?=\d)/, "")

    // If result is empty (was all zeros), return '0'
    return cleaned === "" ? "0" : cleaned
  }

  const handleProfitTargetChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const cleanedValue = removeLeadingZeros(e.target.value)
    setBotConfig({ ...botConfig, profitTarget: cleanedValue === "" ? 0 : Number(cleanedValue) })
  }

  const handleLossTargetChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const cleanedValue = removeLeadingZeros(e.target.value)
    setBotConfig({ ...botConfig, lossTarget: cleanedValue === "" ? 0 : Number(cleanedValue) })
  }

  const handleInitialAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const cleanedValue = removeLeadingZeros(e.target.value)
    const numValue = cleanedValue === "" ? 0 : Number(cleanedValue)
    setBotConfig({ ...botConfig, initialAmount: numValue })
  }

  const handleMartingaleCountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const cleanedValue = removeLeadingZeros(e.target.value)
    setBotConfig({ ...botConfig, martingaleCount: cleanedValue === "" ? 0 : Number(cleanedValue) })
  }

  const handleMartingaleFactorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const cleanedValue = removeLeadingZeros(e.target.value)
    setBotConfig({ ...botConfig, martingaleFactor: cleanedValue === "" ? 0 : Number(cleanedValue) })
  }

  useEffect(() => {
    botRunningRef.current = botRunning
  }, [botRunning])

  useEffect(() => {
    if (typeof window === "undefined") return

    const storedToken = localStorage.getItem("mybroker_token")
    if (!storedToken) {
      router.push("/login")
      return
    }

    // Set token to state so other useEffects can use it
    setApiToken(storedToken)

    // Fetch available assets from ZyroOption broker
    const fetchAvailableAssets = async () => {
      try {
        console.log("[v0] Fetching available assets from ZyroOption...")
        const response = await fetch("/api/available-assets", {
          headers: {
            Authorization: `Bearer ${storedToken}`,
          },
        })

        if (!response.ok) {
          console.error("[v0] Failed to fetch assets:", response.status)
          return
        }

        const data = await response.json()
        console.log("[v0] Available assets loaded from ZyroOption:", data.assets?.map((a: any) => a.value))
      } catch (error) {
        console.error("[v0] Error fetching available assets:", error)
      }
    }

    fetchAvailableAssets()
  }, [router])

  useEffect(() => {
    if (typeof window !== "undefined") {
      audioRef.current = new Audio("https://hebbkx1anhila5yf.public.blob.vercel-storage.com/%C3%81udio%20do%20WhatsApp%20de%202025-09-15%20%C3%A0%28s%29%2015.47.05_b1f5106c%20%28online-audio-converter.com%29-cWpARvbOnc3yPP5X1YNiR2bMiVtOTL.mp3")
      audioRef.current.volume = 0.5 // Set volume to 50%
    }
  }, [])

  useEffect(() => {
    if (typeof window === "undefined" || !apiToken) return

    const fetchUserData = async () => {
      try {
        const controller = new AbortController()
        const timeoutId = setTimeout(() => controller.abort(), 10000) // 10 second timeout

        const userId = localStorage.getItem("mybroker_user_id")
        const headers: Record<string, string> = {
          "api-token": apiToken,
        }
        if (userId) {
          headers["x-user-id"] = userId
        }

        const response = await fetch("/api/user-data", {
          headers,
          signal: controller.signal,
        })
        clearTimeout(timeoutId)

        if (response.ok) {
          const data = await response.json()
          setUserData(data)
          console.log("[v0] User data loaded:", data)
        } else {
          console.error("[v0] Failed to fetch user data")
          if (response.status === 401) {
            localStorage.removeItem("mybroker_token")
            router.push("/login")
          }
        }
      } catch (error) {
        console.error("[v0] Error fetching user data:", error)
      }
    }

    fetchUserData()
  }, [apiToken])

  useEffect(() => {
    if (typeof window === "undefined" || !apiToken) return

    const fetchWallets = async () => {
      try {
        const controller = new AbortController()
        const timeoutId = setTimeout(() => controller.abort(), 10000) // 10 second timeout

        const userId = localStorage.getItem("mybroker_user_id")
        const headers: Record<string, string> = {
          "api-token": apiToken,
        }
        if (userId) {
          headers["x-user-id"] = userId
        }

        const response = await fetch("/api/wallets", {
          headers,
          signal: controller.signal,
        })
        clearTimeout(timeoutId)

        if (response.ok) {
          const data = await response.json()
          setWallets(data)

          if (Array.isArray(data) && data.length > 0) {
            const wallet = data[0]
            const realBal = wallet.balance || 0
            const bonusBal = wallet.bonus || 0
            const demoBal = wallet.demo_balance || 0

            setDemoBalance(demoBal)
            setRealBalance(realBal)
            setBonusBalance(bonusBal)
            
            // VIP status based on balance >= 300
            setIsVip(realBal >= 300)

            console.log("[v0] Wallets loaded - Demo:", demoBal, "Real:", realBal, "Bonus:", bonusBal, "IsVIP:", realBal >= 300)
          } else {
            console.log("[v0] No wallet data available")
          }
        }
      } catch (error) {
        console.error("[v0] Error fetching wallets:", error)
      }
    }

    fetchWallets()
  }, [apiToken])

  const handleRefreshBalance = async () => {
    setIsLoadingBalance(true)
    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 10000)

      const userId = localStorage.getItem("mybroker_user_id")
      const headers: Record<string, string> = {
        "api-token": apiToken,
      }
      if (userId) {
        headers["x-user-id"] = userId
      }

      const response = await fetch("/api/wallets", {
        headers,
        signal: controller.signal,
      })
      clearTimeout(timeoutId)

      if (response.ok) {
        const data = await response.json()
        setWallets(data)

        if (Array.isArray(data) && data.length > 0) {
          const wallet = data[0]
          const realBal = wallet.balance || 0
          const bonusBal = wallet.bonus || 0
          const demoBal = wallet.demo_balance || 0

          setDemoBalance(demoBal)
          setRealBalance(realBal)
          setBonusBalance(bonusBal)
          
          // VIP status based on balance >= 300
          setIsVip(realBal >= 300)
          
          console.log("[v0] Balance refreshed - Real:", realBal, "IsVIP:", realBal >= 300)
        }
      }
    } catch (error) {
      console.error("[v0] Error refreshing balance:", error)
    } finally {
      setIsLoadingBalance(false)
    }
  }

  useEffect(() => {
    if (typeof window === "undefined" || !apiToken || !selectedAsset) return

    // Guards to prevent piling up requests:
    // 1. `inFlight` blocks new fetches while the previous one is still pending
    // 2. `aborted` flag stops state updates after the effect cleanup runs
    // 3. AbortController cancels the underlying network request on unmount
    let inFlight = false
    let aborted = false
    const activeController = new AbortController()

    const fetchPrice = async () => {
      if (inFlight || aborted) return
      inFlight = true

      const timeoutId = setTimeout(() => {
        try {
          activeController.abort()
        } catch {}
      }, 8000)

      try {
        const response = await fetch(`/api/prices/${selectedAsset}`, {
          headers: {
            "api-token": apiToken,
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          signal: activeController.signal,
        })

        clearTimeout(timeoutId)
        if (aborted) return

        if (response.ok) {
          const data = await response.json()
          if (aborted) return
          setCurrentPrice(data)
          const price = data.closePrice || data.price || data.value || 0
          if (price) {
            setPriceHistory((prev) => {
              const next = [...prev, price]
              return next.length > 100 ? next.slice(-100) : next
            })
          }
        } else {
          const mockPrices: Record<string, any> = {
            BTCUSD: { closePrice: 45000, price: 45000 },
            ETHUSD: { closePrice: 2800, price: 2800 },
            XRPUSD: { closePrice: 0.65, price: 0.65 },
          }
          const mockPrice = mockPrices[selectedAsset] || { closePrice: 100, price: 100 }
          setCurrentPrice(mockPrice)
        }
      } catch (error: any) {
        clearTimeout(timeoutId)
        if (aborted || error?.name === "AbortError") return
        const mockPrices: Record<string, any> = {
          BTCUSD: { closePrice: 45000, price: 45000 },
          ETHUSD: { closePrice: 2800, price: 2800 },
          XRPUSD: { closePrice: 0.65, price: 0.65 },
        }
        const mockPrice = mockPrices[selectedAsset] || { closePrice: 100, price: 100 }
        setCurrentPrice(mockPrice)
      } finally {
        inFlight = false
      }
    }

    fetchPrice()
    const interval = setInterval(fetchPrice, 60000)

    return () => {
      aborted = true
      clearInterval(interval)
      try {
        activeController.abort()
      } catch {}
    }
  }, [apiToken, selectedAsset])

  // NOTE: o useEffect que buscava preço de TODOS os ativos em loop foi removido
  // por ser redundante: o useEffect acima já busca o preço do `selectedAsset`,
  // que é o único usado pela UI/lógica do bot. Buscar todos causava 4+ requests
  // a cada 60s desnecessariamente, e em caso de erro de rede acumulava requests
  // pendentes até gerar `ERR_INSUFFICIENT_RESOURCES` no navegador.

  useEffect(() => {
    if (typeof window === "undefined" || !apiToken) return

    const fetchTrades = async () => {
      try {
        const controller = new AbortController()
        const timeoutId = setTimeout(() => controller.abort(), 10000) // 10 second timeout

        const userId = localStorage.getItem("mybroker_user_id")
        const headers: Record<string, string> = {
          "api-token": apiToken,
        }
        if (userId) {
          headers["x-user-id"] = userId
        }

        const response = await fetch("/api/trades?page=1&pageSize=20", {
          headers,
          signal: controller.signal,
        })
        clearTimeout(timeoutId)

        if (response.ok) {
          const data = await response.json()
          setTrades(data.data || [])

          const completedTrades = data.data?.filter((trade: Trade) => trade.result) || []
          const winCount = completedTrades.filter((trade: Trade) => trade.result === "WIN").length
          const lossCount = completedTrades.filter((trade: Trade) => trade.result === "LOSS").length

          setWins(winCount)
          setLosses(lossCount)
          console.log("[v0] Trades loaded:", data.data)
        }
      } catch (error) {
        console.error("[v0] Error fetching trades:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchTrades()
  }, [apiToken])

  useEffect(() => {
    if (!apiToken || !botRunning) return

    // Increased from 30s to 60s to reduce API calls while bot is running
    const refreshInterval = setInterval(() => {
      fetchTradesUpdate()
    }, 60000)

    return () => clearInterval(refreshInterval)
  }, [apiToken, botRunning])

  const fetchTradesUpdate = async () => {
    if (!apiToken) return

    try {
      const userId = localStorage.getItem("mybroker_user_id")
      const headers: Record<string, string> = {
        "api-token": apiToken,
      }
      if (userId) {
        headers["x-user-id"] = userId
      }

      const response = await fetch("/api/trades?page=1&pageSize=20", {
        headers,
      })

      if (response.ok) {
        const data = await response.json()
        setTrades(data.data || [])

        const completedTrades = data.data?.filter((trade: Trade) => trade.result) || []
        const winCount = completedTrades.filter((trade: Trade) => trade.result === "WIN").length
        const lossCount = completedTrades.filter((trade: Trade) => trade.result === "LOSS").length

        setWins(winCount)
        setLosses(lossCount)
        console.log("[v0] Trades refreshed from API:", completedTrades.length, "completed trades")
      }
    } catch (error) {
      console.error("[v0] Erro ao buscar trades:", error)
    }
  }

  useEffect(() => {
    if (apiToken) {
      const storedImage = localStorage.getItem(`profile_image_${apiToken}`)
      if (storedImage) {
        setProfileImage(storedImage)
      }
    }
  }, [apiToken])

  useEffect(() => {
  if (activeTrade && tradeExpiration) {
  const timer = setInterval(() => {
  const now = new Date()
  const remainingMs = tradeExpiration.getTime() - now.getTime()
  const remainingSeconds = Math.max(0, Math.floor(remainingMs / 1000))
  
  setTimeRemaining(remainingSeconds)
  
  // Don't clear activeTrade when it expires - let the polling logic handle it
  // The polling will wait for the result from the API and then clear it
  // Only show "Aguardando resultado..." in the UI when expired
  if (remainingSeconds <= 0) {
  console.log("[v0] Trade timer expired, waiting for API result...")
  // Don't clear activeTrade here - let the continuous polling handle it
  // setActiveTrade(null)
  // setTradeExpiration(null)
  }
  }, 1000)
  
  return () => clearInterval(timer)
  }
  }, [activeTrade, tradeExpiration])

  const generateRandomAccuracy = () => {
    return Math.floor(Math.random() * 4) + 94 // Random between 94-97
  }

  const updateAlgorithmAccuracies = () => {
    const newAccuracies: { [key: string]: number } = {}
    availableAlgorithms.forEach((algorithm) => {
      newAccuracies[algorithm.name] = generateRandomAccuracy()
    })
    setAlgorithmAccuracies(newAccuracies)
  }

  useEffect(() => {
    // Initialize accuracies on component mount
    updateAlgorithmAccuracies()

    // Set up interval to update every 30 minutes (1800000 ms)
    const interval = setInterval(updateAlgorithmAccuracies, 1800000)

    return () => clearInterval(interval)
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen bg-[#000000] text-white font-sans flex items-center justify-center">
        <div className="text-center">
          <div className="mb-4 animate-pulse">
            <img
              src="/logo-apollo.png"
              alt="Apollo"
              className="h-16 w-auto object-contain mx-auto"
              style={{ imageRendering: "crisp-edges" }}
            />
          </div>
          <div className="text-white">Carregando dados...</div>
        </div>
      </div>
    )
  }

  const handleStartTrading = () => {
    if (!selectedAsset) {
      // toast({
      //   title: "Selecione um ativo",
      //   description: "Você precisa selecionar um ativo antes de iniciar o bot.",
      //   variant: "destructive",
      // })
      alert("Selecione um ativo") // Use alert as toast is not available in this context
      return
    }

    const totalRealBalance = realBalance + bonusBalance
    const currentBalance = selectedBalanceType === "REAL" ? totalRealBalance : demoBalance
    console.log(
      "[v0] handleStartTrading - currentBalance:",
      currentBalance,
      "selectedBalanceType:",
      selectedBalanceType,
      "realBalance:",
      realBalance,
      "bonusBalance:",
      bonusBalance,
      "totalRealBalance:",
      totalRealBalance,
      "demoBalance:",
      demoBalance,
    )

    if (selectedBalanceType === "REAL") {
      if (currentBalance === 0) {
        setBalancePopupType("zero")
        setShowInsufficientBalancePopup(true)
        return
      } else if (currentBalance < 300) {
        setBalancePopupType("insufficient")
        setShowInsufficientBalancePopup(true)
        return
      }
    }

    setShowConfigModal(true)
  }

  const startBot = (config: BotConfig) => {
    if (botRunningRef.current) return

    botRunningRef.current = true
    setBotConfig(config)
    botConfigRef.current = config
    setBotRunning(true)
    setOperationStep("connection")

    // Mark the start of this session so the watchdog only counts new trades.
    // Subtract 1 second to account for any trade that may have been created
    // in the same instant the user clicked start.
    sessionStartTimeRef.current = Date.now() - 1000

    // Clear session-tracked trade IDs (start fresh)
    sessionTradeIdsRef.current = new Set()
    setSessionTradesVersion((v) => v + 1)

    // Reset goal popup state so it can fire fresh in this session
    setShowGoalPopup(false)

    let lastOperationTimestamp = 0
    let isFirstOperation = true
    let tradeCompletedAt = 0
    let direction: "BUY" | "SELL" | undefined = undefined
    let sessionProfit = 0
    let consecutiveLosses = 0
    let tradesCount = 0
    isExecutingTradeRef.current = false
    currentTradeIdRef.current = null

    console.log("[v0] Starting trading bot with config:", config, "Balance type:", selectedBalanceType)
    console.log("[v0] Profit target: R$", config.profitTarget, "Loss target: R$", config.lossTarget)

    // Reference to fallback interval id, set later if Worker is unavailable
    let fallbackIntervalId: ReturnType<typeof setInterval> | null = null

    // Helper to clean up the timer worker (and fallback interval if used)
    const stopPolling = () => {
      if (timerWorkerRef.current) {
        timerWorkerRef.current.postMessage({ type: "STOP" })
        timerWorkerRef.current.terminate()
        timerWorkerRef.current = null
      }
      if (fallbackIntervalId !== null) {
        clearInterval(fallbackIntervalId)
        fallbackIntervalId = null
      }
    }

    // The polling tick function - executed every interval by the Worker.
    // Using a Web Worker as the timer source prevents browser throttling
    // when the tab is minimized or in background.
    const pollingTick = async () => {
      if (!botRunningRef.current && !currentTradeIdRef.current) {
        stopPolling()
        console.log("[v0] Bot stopped, clearing polling interval")
        setOperationStep("connection")
        return
      }

      console.log("[v0] Polling state:", {
        currentTradeId: currentTradeIdRef.current,
        isProcessingTrade: isExecutingTradeRef.current,
        botRunning: botRunningRef.current,
        totalProfit: totalProfitRef.current,
        profitTarget: botConfigRef.current.profitTarget,
        lossTarget: botConfigRef.current.lossTarget,
      })

      if (currentTradeIdRef.current) {
        try {
          const userId = localStorage.getItem("mybroker_user_id")
          const headers: Record<string, string> = {
            "api-token": apiToken,
            "Content-Type": "application/json",
          }
          if (userId) {
            headers["x-user-id"] = userId
          }

          const requestBody = `{"betId":"${currentTradeIdRef.current}"}`

          const tradeStatus = await fetch(`/api/trades/consult`, {
            method: "POST",
            headers,
            body: requestBody,
          })

          // FIX: Use 'tradeStatus' for response.ok check, not 'response'
          if (tradeStatus.ok) {
            const updatedTrade = await tradeStatus.json()
            console.log("[v0] Trade status updated:", updatedTrade.status, "Result:", updatedTrade.result)

            const now = new Date()
            const expiresAt = updatedTrade.expires_at ? new Date(updatedTrade.expires_at) : null
            const hasExpired = expiresAt && now > expiresAt
            
            // Calculate how long since the trade expired (in seconds)
            const secondsSinceExpiry = expiresAt ? Math.floor((now.getTime() - expiresAt.getTime()) / 1000) : 0

            const isExpiredPending = hasExpired && (updatedTrade.result === null || updatedTrade.result === undefined)

            if (isExpiredPending) {
              // Wait up to 60 seconds after expiry for the API to return a result
              if (secondsSinceExpiry < 60) {
                console.log(`[v0] Trade expired ${secondsSinceExpiry}s ago, still waiting for API result (max 60s)...`)
                // Don't treat as DRAW yet, keep waiting - but continue checking other conditions
              } else {
                // Only treat as DRAW after waiting 60+ seconds
                console.log("[v0] Trade expired 60+ seconds ago with no result, treating as DRAW")
                updatedTrade.status = "COMPLETED"
                updatedTrade.result = "DRAW"
                updatedTrade.pnl = 0
              }
            }
            // </CHANGE>

            if (
              updatedTrade.status === "COMPLETED" &&
              updatedTrade.result !== null &&
              updatedTrade.result !== undefined
            ) {
              const result = updatedTrade.result
              const resultUpper = (result || "").toString().toUpperCase()
              const isWin = resultUpper === "WIN" || resultUpper === "WON"
              const isLoss = resultUpper === "LOSS" || resultUpper === "LOSE" || resultUpper === "LOST"
              const isDraw = resultUpper === "DRAW" || resultUpper === "TIE" || resultUpper === "EMPATE"

              // Calculate PnL from API; fallback to stake-based calculation if API doesn't return a valid value
              const apiPnL =
                updatedTrade.pnl !== undefined && updatedTrade.pnl !== null
                  ? Number(updatedTrade.pnl)
                  : updatedTrade.profit !== undefined && updatedTrade.profit !== null
                    ? Number(updatedTrade.profit)
                    : null

              const stakeAmount = Number(
                updatedTrade.amount || updatedTrade.stake || currentAmount || 0,
              )
              const payoutRate = Number(updatedTrade.payout_percentage || 0.87)

              // If API returned a valid non-zero pnl, trust it. Otherwise calculate from stake.
              let tradePnL: number
              if (apiPnL !== null && apiPnL !== 0) {
                tradePnL = apiPnL
              } else if (isLoss) {
                tradePnL = -stakeAmount
              } else if (isWin) {
                tradePnL = stakeAmount * payoutRate
              } else {
                tradePnL = 0
              }

              console.log("[v0] DEBUG - API returned profit:", updatedTrade.profit)
              console.log("[v0] DEBUG - API returned pnl:", updatedTrade.pnl)
              console.log("[v0] DEBUG - Stake amount:", stakeAmount)
              console.log("[v0] DEBUG - Final tradePnL:", tradePnL)
              console.log("[v0] DEBUG - Trade result:", updatedTrade.result)
              console.log("[v0] DEBUG - isWin check:", isWin, "- resultUpper:", resultUpper)
              console.log("[v0] DEBUG - isLoss check:", isLoss, "- resultUpper:", resultUpper)

              console.log("[v0] Trade completed:", {
                isWin,
                isLoss,
                isDraw,
                pnl: tradePnL,
                result: updatedTrade.result,
                status: updatedTrade.status,
              })

              // Update martingale logic - use ref to avoid stale closure
              if (isWin) {
                consecutiveLosses = 0
                currentAmount = botConfigRef.current.initialAmount
              } else if (isLoss) {
                consecutiveLosses++

                if (consecutiveLosses < botConfigRef.current.martingaleCount) {
                  currentAmount *= botConfigRef.current.martingaleFactor
                  console.log("[v0] Applying martingale, new amount:", currentAmount)
                } else {
                  currentAmount = botConfigRef.current.initialAmount
                  consecutiveLosses = 0
                  console.log("[v0] Martingale limit reached, resetting amount")
                }
              } else if (isDraw) {
                console.log("[v0] Trade resulted in draw/tie - no P&L change, amount remains:", currentAmount)
              }

              const validatedPnL = isWin || isLoss ? tradePnL : 0
              console.log("[v0] Validated PnL (excluding draws):", validatedPnL, "Original PnL:", tradePnL)

              // Accumulate the session profit (persistent across polling iterations)
              sessionProfit += validatedPnL
              const accumulatedProfit = sessionProfit
              console.log(
                "[v0] === SESSION PROFIT === sessionProfit:", sessionProfit,
                "| totalProfitRef:", totalProfitRef.current,
                "| accumulatedProfit:", accumulatedProfit,
              )

              if (audioRef.current) {
                audioRef.current.play().catch((error) => {
                  console.log("[v0] Audio play failed:", error)
                })
              }

              tradesCount++

              setTradeHistory((prevHistory) => {
                // Only check for duplicate by ID, not by created_at + stake + symbol
                // because multiple trades can have the same symbol and stake but different IDs
                if (prevHistory.some((t) => t.id === currentTradeIdRef.current)) {
                  console.log("[v0] Trade already in history, skipping duplicate")
                  return prevHistory
                }

                const completedTrade = {
                  id: currentTradeIdRef.current, // This should now have the correct ID
                  symbol: selectedAsset,
                  amount: currentAmount,
                  direction: Math.random() > 0.5 ? "UP" : "DOWN",
                  status: "COMPLETED",
                  createdAt: new Date().toISOString(),
                  closeType: "COMPLETED",
                  stake: updatedTrade.stake || currentAmount,
                  entry_price: updatedTrade.entry_price || updatedTrade.openPrice,
                  exit_price: updatedTrade.exit_price || updatedTrade.closePrice,
                  payout_percentage: updatedTrade.payout_percentage || 0.87,
                  result: result,
                  profit: updatedTrade.profit !== undefined ? Number(updatedTrade.profit) : validatedPnL, // Use validatedPnL for profit
                  created_at: updatedTrade.created_at,
                  expires_at: updatedTrade.expires_at,
                  closed_at: updatedTrade.closed_at,
                  pnl: updatedTrade.profit !== undefined ? Number(updatedTrade.profit) : validatedPnL, // Use validatedPnL for pnl
                }

                console.log("[v0] ===== TRADE BEING ADDED TO HISTORY START =====")
                console.log("[v0] Trade ID:", completedTrade.id)
                console.log("[v0] Result field:", completedTrade.result)
                console.log("[v0] Profit field:", completedTrade.profit, "- Type:", typeof completedTrade.profit)
                console.log("[v0] PnL field:", completedTrade.pnl, "- Type:", typeof completedTrade.pnl)
                console.log("[v0] Complete trade object:", completedTrade)
                console.log("[v0] ===== TRADE BEING ADDED TO HISTORY END =====")

                const newHistory = [completedTrade, ...prevHistory]
                console.log("[v0] Trade added to history. Total trades:", newHistory.length)
                return newHistory
              })

              setBotStats({
                currentStreak: consecutiveLosses,
                totalProfit: accumulatedProfit, // Use local accumulator that's always in sync
                tradesCount: tradesCount + 1,
              })

              console.log("[v0] ==== PROFIT CHECK START ====")
              // Use local accumulatedProfit (always in sync) and ref for config
              const currentConfig = botConfigRef.current
              const checkProfit = accumulatedProfit // Already includes this trade's PnL (line 1201)
              console.log("[v0] Total accumulated profit:", checkProfit)
              console.log("[v0] Profit target (from ref):", currentConfig.profitTarget)
              console.log("[v0] Loss target (from ref):", -currentConfig.lossTarget)
              console.log("[v0] Last trade PnL:", validatedPnL)
              console.log("[v0] Last trade result:", result)

              // Double-check: Only stop if we genuinely reached the target
              const reachedProfitTarget = checkProfit >= currentConfig.profitTarget && currentConfig.profitTarget > 0
              const reachedLossTarget = checkProfit <= -currentConfig.lossTarget && currentConfig.lossTarget > 0

              console.log("[v0] Reached profit target?", reachedProfitTarget)
              console.log("[v0] Reached loss target?", reachedLossTarget)
              console.log("[v0] ==== PROFIT CHECK END ====")

              if (reachedProfitTarget) {
                console.log(
                  "[v0] ✅ PROFIT TARGET REACHED! Current profit:",
                  checkProfit,
                  "Target:",
                  currentConfig.profitTarget,
                )
                setGoalPopupType("profit")
                setGoalPopupAmount(checkProfit)
                setFinalProfit(checkProfit) // FREEZE the profit value to prevent further updates
                setShowGoalPopup(true)

                setActiveTrade(null)
                setTradeExpiration(null)
                setOperationStep("connection")
                setBotRunning(false)
                botRunningRef.current = false // Also update the ref
                currentTradeIdRef.current = null // Clear the trade ID
                stopPolling() // Stop the timer worker
                return
              }

              if (reachedLossTarget) {
                console.log("[v0] ❌ STOP LOSS REACHED! Current profit:", checkProfit, "Target:", -currentConfig.lossTarget)
                setGoalPopupType("loss")
                setGoalPopupAmount(Math.abs(checkProfit))
                setFinalProfit(checkProfit) // FREEZE the loss value to prevent further updates
                setShowGoalPopup(true)

                setActiveTrade(null)
                setTradeExpiration(null)
                setOperationStep("connection")
                setBotRunning(false)
                botRunningRef.current = false // Also update the ref
                currentTradeIdRef.current = null // Clear the trade ID
                stopPolling() // Stop the timer worker
                return
              }

              tradeCompletedAt = Date.now()
              currentTradeIdRef.current = null
              isExecutingTradeRef.current = false // Set to false after completing processing
              setActiveTrade(null)
              fetchTradesUpdate()
              console.log("[v0] Trade completed, waiting 5 seconds before next trade")
              setOperationStep("connection")

              if (!botRunningRef.current) {
                console.log("[v0] Bot was stopped, clearing active trade and stopping polling")
                currentTradeIdRef.current = null
                isExecutingTradeRef.current = false
                setActiveTrade(null)
                setTradeExpiration(null)
                setOperationStep("connection")
                // The interval will be cleared by the condition at the start of the loop
                return
              }
            } else if (updatedTrade.result === null || updatedTrade.result === undefined) {
              console.log("[v0] Trade still in progress, waiting for result...")
            }
          }
        } catch (error) {
          console.error("[v0] Error in continuous polling:", error)
        }
      }

      // Check if a trade is currently being executed or if there's an active trade ID to process
      if (!currentTradeIdRef.current && !isExecutingTradeRef.current && botRunningRef.current) {
        const timeSinceCompletion = Date.now() - tradeCompletedAt

        // Wait for 5 seconds after a trade completes before attempting a new one
        if (tradeCompletedAt > 0 && timeSinceCompletion < 5000) {
          console.log("[v0] Waiting after trade completion. Time elapsed:", timeSinceCompletion, "ms / 5000 ms")
          return
        }

        console.log("[v0] Ready to execute next trade")
        executeNextTrade()
      }
    }

    // Initialize Web Worker for the timer.
    // Web Workers run in a separate thread and are NOT throttled when the
    // browser tab is minimized or in background, so the bot keeps polling
    // at the configured interval even with the tab inactive.
    let isTickRunning = false

    const safeTick = async () => {
      if (isTickRunning) return // skip overlapping ticks
      isTickRunning = true
      try {
        await pollingTick()
      } catch (err) {
        console.error("[v0] Error in pollingTick:", err)
      } finally {
        isTickRunning = false
      }
    }

    try {
      timerWorkerRef.current = new Worker("/bot-timer.worker.js")
      timerWorkerRef.current.onmessage = (event) => {
        if (event.data?.type === "TICK") {
          safeTick()
        }
      }
      timerWorkerRef.current.postMessage({ type: "START", interval: 2000 })
      console.log("[v0] Bot timer worker started (immune to background throttling)")
    } catch (err) {
      console.warn("[v0] Web Worker not available, falling back to setInterval:", err)
      fallbackIntervalId = setInterval(safeTick, 2000)
    }

    async function executeNextTrade() {
      if (!botRunningRef.current) {
        console.log("[v0] Bot is not running, skipping trade execution")
        isExecutingTradeRef.current = false
        currentTradeIdRef.current = null
        return
      }

      if (isExecutingTradeRef.current || currentTradeIdRef.current) {
        console.log("[v0] Trade already in progress, skipping. isExecuting:", isExecutingTradeRef.current, "currentTradeId:", currentTradeIdRef.current)
        return
      }

      const currentTime = Date.now()
      const timeSinceLastOperation = currentTime - lastOperationTimestamp

      if (lastOperationTimestamp > 0 && timeSinceLastOperation < 10000) {
        console.log(
          "[v0] Less than 10 seconds since last operation, skipping. Time elapsed:",
          timeSinceLastOperation,
          "ms",
        )
        return
      }

      if (isFirstOperation) {
        console.log("[v0] First operation detected, waiting 10 seconds for warm-up...")
        isExecutingTradeRef.current = true // Set flag immediately

        await new Promise((resolve) => setTimeout(resolve, 10000))

        if (!botRunningRef.current) {
          console.log("[v0] Bot stopped during warm-up period")
          isExecutingTradeRef.current = false
          return
        }

        isFirstOperation = false
        console.log("[v0] Warm-up complete, proceeding with first operation")
      }

      isExecutingTradeRef.current = true
      lastOperationTimestamp = Date.now()
      console.log("[v0] Starting trade execution at timestamp:", lastOperationTimestamp)

      setOperationStep("execution")

      try {
        direction = getAlgorithmDirection(selectedAlgorithm, currentPrice?.closePrice || 0, priceHistory)
        const algorithmAmount = getAlgorithmAmount(selectedAlgorithm, currentAmount)

        console.log("[v0] Executing trade:", {
          algorithm: selectedAlgorithm,
          direction,
          amount: algorithmAmount,
          balanceType: selectedBalanceType,
        })

        // Usar token do localStorage AQUI, não do estado!
        const token = localStorage.getItem("mybroker_token")
        if (!token) {
          console.error("[v0] ❌ Token não encontrado no localStorage!")
          console.log("[v0] Tokens armazenados no localStorage:", Object.keys(localStorage))
          isExecutingTradeRef.current = false
          alert("Sessão expirada. Por favor, faça login novamente.")
          handleStopBot()
          return
        }

        console.log("[v0] ✅ Token recuperado com sucesso do localStorage")

        const userId = localStorage.getItem("mybroker_user_id")
        const headers: Record<string, string> = {
          "api-token": token,
          "Content-Type": "application/json",
        }
        if (userId) {
          headers["x-user-id"] = userId
        }

        const body = `{"isDemo":${selectedBalanceType === "DEMO"},"closeType":"${selectedExpiration}","direction":"${direction}","symbol":"${selectedAsset}","amount":${algorithmAmount}}`

        console.log("[v0] Enviando requisição para /api/trades/open com body:", body)
        console.log("[v0] Token presente:", !!token)

        const response = await fetch("/api/trades/open", {
          method: "POST",
          headers,
          body: body,
        })

        if (response.ok) {
          const tradeData = await response.json()
          console.log("[v0] Trade opened successfully:", tradeData)

          currentTradeIdRef.current = tradeData.id

          // Register this trade as part of the current session.
          // The watchdog uses this set to compute sessionProfit reliably,
          // independent of `created_at` formats from the broker API.
          if (tradeData.id) {
            sessionTradeIdsRef.current.add(String(tradeData.id))
            setSessionTradesVersion((v) => v + 1)
            console.log("[v0] [SESSION] Trade ID registered:", tradeData.id, "| total in session:", sessionTradeIdsRef.current.size)
          }

          tradesCount++
          isExecutingTradeRef.current = false // Clear flag after successful trade

          setActiveTrade({
            id: tradeData.id,
            symbol: selectedAsset,
            direction: direction,
            amount: algorithmAmount, // This might be the stake amount
            openTime: new Date().toISOString(),
            // Populate with data that might be available from the response
            valor: tradeData.amount, // Assuming 'amount' from response is the initial bet, this may be the 'stake'
            retorno: tradeData.retorno,
            win_amount: tradeData.win_amount,
            stake: tradeData.stake || algorithmAmount, // Use the actual stake amount if available
            openPrice: tradeData.openPrice,
            closePrice: tradeData.closePrice,
            payout_percentage: tradeData.payout_percentage,
            created_at: tradeData.created_at,
            expires_at: tradeData.expires_at,
            closed_at: tradeData.closed_at,
            // Add other relevant fields from tradeData if they exist
          })

          // Calculate and set trade expiration
          // Assuming tradeData.expires_at is a timestamp or ISO string
          if (tradeData.expires_at) {
            setTradeExpiration(new Date(tradeData.expires_at))
          } else {
            // Fallback if expires_at is not provided, calculate based on selectedExpiration
            const expirationSeconds = getExpirationSeconds(selectedExpiration)
            const expirationDate = new Date(Date.now() + expirationSeconds * 1000)
            setTradeExpiration(expirationDate)
          }

          setOperationStep("result")
        } else {
          const errorText = await response.text()
          console.error("[v0] Failed to open trade:", response.status, errorText)

          if (response.status === 400 && errorText.includes("Insufficient balance")) {
            setShowInsufficientBalancePopup(true)
            handleStopBot()
          } else if (response.status === 403 || response.status === 401) {
            // Token might be expired - try to refresh first
            console.log("[v0] Authentication error (403/401) - attempting token refresh")
            const newToken = await refreshAccessToken()
            
            if (newToken) {
              console.log("[v0] Token refreshed, will retry on next signal")
              // Don't redirect - just let the next trade attempt use the new token
              isExecutingTradeRef.current = false
              lastOperationTimestamp = 0
              setOperationStep("connection")
              return
            }
            
            // Refresh failed, redirect to login
            console.error("[v0] Token refresh failed - redirecting to login")
            alert("Sua sessão expirou. Por favor, faça login novamente.")
            router.push("/token")
            return
          }

          isExecutingTradeRef.current = false // Clear flag on error
          lastOperationTimestamp = 0
          setOperationStep("connection")
        }
      } catch (error) {
        console.error("[v0] Bot trade error:", error)
        isExecutingTradeRef.current = false // Clear flag on exception

        lastOperationTimestamp = 0
        setOperationStep("connection")
      }
    }

    // First trade is fired by the polling tick once the worker starts.
    // We don't call executeNextTrade() directly here to avoid duplicate calls.
  }

  const handleStopBot = () => {
    console.log("[v0] Stopping bot")
    // Don't stop immediately if there's an active trade - let it complete first
    if (activeTrade) {
      console.log("[v0] Active trade detected, will stop after trade completes")
      setBotRunning(false)
      botRunningRef.current = false
      // The polling will continue and detect the completed trade, then stop
    } else {
      setActiveTrade(null)
      setTradeExpiration(null)
      setOperationStep("connection")
      setCooldownActive(false)
      setBotRunning(false)
      botRunningRef.current = false
      sessionStartTimeRef.current = null
      sessionTradeIdsRef.current = new Set()
      setSessionTradesVersion((v) => v + 1)
      currentTradeIdRef.current = null
      isExecutingTradeRef.current = false

      // Stop the timer worker
      if (timerWorkerRef.current) {
        try {
          timerWorkerRef.current.postMessage({ type: "STOP" })
          timerWorkerRef.current.terminate()
        } catch {}
        timerWorkerRef.current = null
      }
    }
  }

  const handleLogout = () => {
    localStorage.removeItem("mybroker_token")
    router.push("/login")
  }

  // Renamed to getEffectiveBalance
  const getEffectiveBalance = () => {
    return selectedBalanceType === "DEMO" ? demoBalance : realBalance + bonusBalance
  }

  const handleProfileImageClick = () => {
    fileInputRef.current?.click()
  }

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      // Check file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert("Imagem muito grande. Máximo 5MB.")
        return
      }

      // Check file type
      if (!file.type.startsWith("image/")) {
        alert("Por favor, selecione apenas arquivos de imagem.")
        return
      }

      const reader = new FileReader()
      reader.onload = (e) => {
        const imageData = e.target?.result as string
        setProfileImage(imageData)

        // Save to localStorage with user token
        if (apiToken) {
          localStorage.setItem(`profile_image_${apiToken}`, imageData)
          console.log("[v0] Profile image saved for token:", apiToken.substring(0, 10) + "...")
        }
      }
      reader.readAsDataURL(file)
    }
  }

  const formatTimeRemaining = (seconds: number) => {
    const minutes = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${minutes.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  const getExpirationSeconds = (expiration: string) => {
    const option = EXPIRATION_OPTIONS.find((opt) => opt.value === expiration)
    return option ? option.seconds : 10
  }

  const handleCalculatorSubmit = async () => {
    setIsCalculating(true)
    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 10000)

      const defaultPayout = 0.85 // 85% payout for binary options

      // Calculate with proportional entry
      const calcResponse = await fetch("/api/calc", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...calculatorData,
          payout: defaultPayout,
          stake_minimo: 1.0, // This will be overridden by proportional calculation
        }),
        signal: controller.signal,
      })

      clearTimeout(timeoutId)
      const results = await calcResponse.json()
      setCalculatorResults(results)
    } catch (error) {
      console.error("Calculator error:", error)
    } finally {
      setIsCalculating(false)
    }
  }

  const getViabilityColor = (viability: string) => {
    switch (viability) {
      case "ok":
        return "text-green-400"
      case "tight":
        return "text-yellow-400"
      case "impossible":
        return "text-red-400"
      default:
        return "text-gray-400"
    }
  }

  const getViabilityIcon = (viability: string) => {
    switch (viability) {
      case "ok":
        return "✅"
      case "tight":
        return "⚠️"
      case "impossible":
        return "❌"
      default:
        return "❓"
    }
  }

  // ============================================================
  // INDICADORES TÉCNICOS REAIS
  // Substituem Math.random() por análise real do histórico de preços.
  // ============================================================

  // RSI (Relative Strength Index) — mede força do movimento
  // Retorna 0-100. <30 = oversold (compra), >70 = overbought (venda)
  const calcRSI = (prices: number[], period = 14): number | null => {
    if (prices.length < period + 1) return null
    let gains = 0
    let losses = 0
    for (let i = prices.length - period; i < prices.length; i++) {
      const diff = prices[i] - prices[i - 1]
      if (diff >= 0) gains += diff
      else losses -= diff
    }
    const avgGain = gains / period
    const avgLoss = losses / period
    if (avgLoss === 0) return 100
    const rs = avgGain / avgLoss
    return 100 - 100 / (1 + rs)
  }

  // EMA (Exponential Moving Average) — média exponencial mais sensível ao recente
  const calcEMA = (prices: number[], period: number): number | null => {
    if (prices.length < period) return null
    const k = 2 / (period + 1)
    let ema = prices.slice(0, period).reduce((a, b) => a + b, 0) / period
    for (let i = period; i < prices.length; i++) {
      ema = prices[i] * k + ema * (1 - k)
    }
    return ema
  }

  // Tendência simples (slope) sobre os últimos N pontos
  const calcSlope = (prices: number[], lookback = 5): number => {
    if (prices.length < lookback + 1) return 0
    const window = prices.slice(-lookback - 1)
    return (window[window.length - 1] - window[0]) / window[0]
  }

  // Direção das últimas N candles (quantas subiram vs desceram)
  const countDirections = (prices: number[], lookback = 5) => {
    if (prices.length < lookback + 1) return { up: 0, down: 0 }
    let up = 0
    let down = 0
    for (let i = prices.length - lookback; i < prices.length; i++) {
      const diff = prices[i] - prices[i - 1]
      if (diff > 0) up++
      else if (diff < 0) down++
    }
    return { up, down }
  }

  const getAlgorithmDirection = (
    algorithmName: string,
    currentPrice: number,
    previousPrices: number[],
  ): "BUY" | "SELL" => {
    // Constrói série incluindo o preço atual
    const series = currentPrice && currentPrice > 0 ? [...previousPrices, currentPrice] : [...previousPrices]

    // Sem dados suficientes? Cai pra slope simples ou viés neutro
    if (series.length < 5) {
      const slope = calcSlope(series, Math.max(2, series.length - 1))
      if (slope > 0) return "BUY"
      if (slope < 0) return "SELL"
      // Última cartada: leve viés pra BUY (mercado tende a subir no longo prazo)
      return Math.random() > 0.5 ? "BUY" : "SELL"
    }

    switch (algorithmName) {
      case "Sigma": {
        // Mean reversion via RSI: compra em oversold, vende em overbought
        const rsi = calcRSI(series, Math.min(14, series.length - 1))
        const slope = calcSlope(series, 5)
        console.log("[v0] [ALGO Sigma] RSI:", rsi, "slope:", slope)
        if (rsi !== null) {
          if (rsi < 30) return "BUY" // sobrevendido → reversão pra cima
          if (rsi > 70) return "SELL" // sobrecomprado → reversão pra baixo
        }
        // Sem sinal claro de RSI: segue o slope curto
        return slope >= 0 ? "BUY" : "SELL"
      }

      case "Neural": {
        // Cruzamento de EMA rápido x lento (scalping)
        const fast = calcEMA(series, 5)
        const slow = calcEMA(series, 13)
        const slope = calcSlope(series, 3)
        console.log("[v0] [ALGO Neural] EMA5:", fast, "EMA13:", slow, "slope:", slope)
        if (fast !== null && slow !== null) {
          if (fast > slow) return "BUY"
          if (fast < slow) return "SELL"
        }
        return slope >= 0 ? "BUY" : "SELL"
      }

      case "Infinity": {
        // Trend following multi-timeframe
        const shortSlope = calcSlope(series, 3)
        const longSlope = calcSlope(series, 10)
        const dirs = countDirections(series, 5)
        console.log("[v0] [ALGO Infinity] shortSlope:", shortSlope, "longSlope:", longSlope, "dirs:", dirs)
        // Sinais alinhados → operação
        if (shortSlope > 0 && longSlope > 0) return "BUY"
        if (shortSlope < 0 && longSlope < 0) return "SELL"
        // Conflito: usa contagem direcional como desempate
        return dirs.up >= dirs.down ? "BUY" : "SELL"
      }

      case "Orion": {
        // Conservador: combina RSI + EMA + tendência (precisa de confirmação)
        const rsi = calcRSI(series, Math.min(14, series.length - 1))
        const fast = calcEMA(series, 5)
        const slow = calcEMA(series, 20)
        const longSlope = calcSlope(series, 10)
        console.log("[v0] [ALGO Orion] RSI:", rsi, "EMA5:", fast, "EMA20:", slow, "longSlope:", longSlope)
        // BUY: RSI não sobrecomprado + EMAs em alta + tendência longa positiva
        if (rsi !== null && fast !== null && slow !== null) {
          if (rsi < 65 && fast > slow && longSlope > 0) return "BUY"
          if (rsi > 35 && fast < slow && longSlope < 0) return "SELL"
        }
        // Sem confirmação completa: segue a tendência longa
        return longSlope >= 0 ? "BUY" : "SELL"
      }

      default: {
        const slope = calcSlope(series, 5)
        return slope >= 0 ? "BUY" : "SELL"
      }
    }
  }

  const getAlgorithmAmount = (algorithmName: string, baseAmount: number) => {
    // Always return the exact configured amount - never modify the user's "Valor Inicial ($)" setting
    return baseAmount
  }

  const handleCheckoutRedirect = () => {
    const CHECKOUT_URL = "https://pay.kirvano.com/bb40764a-a980-4667-be93-b4e0e6c344d3"
    window.open(CHECKOUT_URL, "_blank")
  }

  const UpgradePopup = () => (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gradient-to-br from-[#1a2332] to-[#0f1b2e] border border-red-500/30 rounded-2xl p-8 max-w-md w-full shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-300">
        <div className="text-center">
          {/* Warning Icon */}
          <div className="mx-auto w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mb-6">
            <svg className="w-8 h-8 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
              />
            </svg>
          </div>

          <h3 className="text-xl font-bold text-white mb-4">Limite de Operações Atingido</h3>

          {/* Message */}
          <p className="text-gray-300 mb-6 leading-relaxed">
            Você atingiu o limite de operações na versão gratuita. Desbloqueie operações ilimitadas fazendo um upgrade.
          </p>

          {/* Buttons */}
          <div className="flex flex-col gap-3">
            <button
              onClick={handleCheckoutRedirect}
              className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-medium py-3 px-6 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              🚀 Desbloquear Ilimitado
            </button>

            <button
              onClick={() => setShowUpgradePopup(false)}
              className="text-gray-400 hover:text-white transition-colors py-2"
            >
              Fechar
            </button>
          </div>
        </div>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-[#0a1628] text-white pb-24">
      <div className="flex items-center justify-between p-4 pt-12">
        <div className="flex items-center gap-2">
          <img src="/logo-apollo.png" alt="Apollo" className="h-12 w-auto" />
        </div>
        
        {/* Home Button - Desktop Only */}
        <Link 
          href="/" 
          className="hidden lg:flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 transition-colors"
          title="Voltar para início"
        >
          <Home className="w-5 h-5" />
          <span className="text-sm font-medium">Início</span>
        </Link>
      </div>

      <div className="container mx-auto px-4 py-6 pb-20">
        

        <div className="mb-6">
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
                      <div className="flex items-center gap-1.5 bg-gray-600/20 border border-gray-500/40 rounded-full px-2 py-0.5">
                        <Lock className="w-3 h-3 md:w-4 md:h-4 text-gray-400" />
                        <span className="text-xs font-bold text-gray-400">FREE</span>
                      </div>
                    ))}
                </div>
                <div className="flex items-center gap-2">
                  <div className="text-lg md:text-2xl font-bold text-white">
                    {isLoadingBalance ? (
                      <span className="text-gray-400">Carregando...</span>
                    ) : (
                      `R$ ${getEffectiveBalance().toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                    )}
                  </div>
                  <button
                    onClick={handleRefreshBalance}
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
              onClick={handleLogout}
              variant="outline"
              className="border-red-500/50 text-red-400 hover:bg-red-500/10 hover:text-red-300 hover:border-red-500 transition-all duration-200 hidden md:flex items-center gap-2 bg-transparent"
            >
              <LogOut className="w-4 h-4" />
              Desconectar Conta
            </Button>

            <Button
              onClick={handleLogout}
              variant="outline"
              size="icon"
              className="border-red-500/50 text-red-400 hover:bg-red-500/10 hover:text-red-300 hover:border-red-500 transition-all duration-200 md:hidden bg-transparent"
            >
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
        </div>

        <div className="mb-6">
          {operationStep !== "connection" && (
            <OperationProgress currentStep={operationStep} />
          )}
        </div>

        {/* Asset Selection */}
        <div className="mb-6">
          <p className="bg-gradient-to-r from-gray-300 to-purple-300 bg-clip-text text-transparent text-lg font-semibold mb-4 text-center">
            Selecionar Ativo
          </p>
          <div className="grid grid-cols-3 gap-3">
            {filteredAssets.map(
              (
                asset, // Use filteredAssets here
              ) => (
                <button
                  key={asset.symbol}
                  onClick={() => setSelectedAsset(asset.symbol)}
                  className={`min-h-24 p-4 rounded-xl border-2 transition-all duration-200 ${
                    selectedAsset === asset.symbol
                      ? "border-purple-500 bg-purple-500/20"
                      : "border-gray-600 bg-gray-800/50 hover:border-purple-400"
                  }`}
                >
                  <div className="flex flex-col items-center gap-2 h-full justify-center">
                    {asset.icon}
                    <span className="text-xs font-medium text-white">{asset.name}</span>
                  </div>
                </button>
              ),
            )}
          </div>
        </div>

        {/* Algorithm Selection */}
        <div className="mb-6">
          <p className="bg-gradient-to-r from-gray-300 to-purple-300 bg-clip-text text-transparent text-lg font-semibold mb-4 text-center">
            Selecionar Algoritmo
          </p>
          <div className="grid grid-cols-2 gap-3">
            {availableAlgorithms.map((algorithm) => (
              <button
                key={algorithm.id}
                onClick={() => setSelectedAlgorithm(algorithm.name)}
                className={`min-h-24 p-4 rounded-xl border-2 transition-all duration-200 ${
                  selectedAlgorithm === algorithm.name
                    ? "border-purple-500 bg-purple-500/20"
                    : "border-gray-600 bg-gray-800/50 hover:border-purple-400"
                }`}
              >
                <div className="flex flex-col items-center gap-2 h-full justify-center">
                  <span className="text-2xl">{algorithm.icon}</span>
                  <span className="text-xs font-medium text-white">{algorithm.name}</span>
                  <span className="text-xs font-medium text-white">
                    {algorithmAccuracies[algorithm.name] || 94}% de acerto
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Trading Controls */}
        <div className="flex flex-col gap-4 mb-8">
          {botRunning ? (
            <Button
              onClick={handleStopBot}
              className="w-full bg-[#e53429] hover:bg-[#d42c1f] text-white py-4 rounded-2xl text-lg font-bold"
            >
              PARAR BOT
            </Button>
          ) : (
            <Button
              onClick={handleStartTrading}
              disabled={botRunning || cooldownActive} // Disable if bot is running or cooldown is active
              className="w-full bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-700 hover:to-purple-600 text-white py-4 rounded-2xl text-lg font-bold disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {cooldownActive ? "COOLDOWN..." : botRunning ? "NEGOCIANDO..." : "INICIAR"}
            </Button>
          )}
        </div>

        <div className="mb-8">
          <Suspense fallback={<div className="px-4 sm:px-6 lg:px-8 py-4"><div className="w-full h-48 bg-gray-800 animate-pulse rounded-2xl"></div></div>}>
            <TradeHistory
              botRunning={botRunning}
              activeTrade={activeTrade}
              cooldownActive={cooldownActive}
              trades={tradeHistory}
            />
          </Suspense>
        </div>

        {checkingSafetyPro ? (
          <div className="px-4 sm:px-6 lg:px-8 py-4">
            <div className="w-full h-48 bg-gray-800 animate-pulse rounded-2xl"></div>
          </div>
        ) : hasSafetyPro ? (
          <div className="px-4 sm:px-6 lg:px-8 py-4">
            <Suspense fallback={<div className="w-full h-48 bg-gray-800 animate-pulse rounded-2xl"></div>}>
              <SafetyProActiveCard userEmail={userData?.email} />
            </Suspense>
          </div>
        ) : (
          /* Safety Pro Offer Card - only show if user doesn't have it */
          <div className="px-4 sm:px-6 lg:px-8 py-4">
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
          </div>
        )}

        <div className="container mx-auto px-4 mb-4"></div>

        <div className="h-48 mb-8"></div>
      </div>

      {/* Bottom Navigation */}
      <BottomNav />

      {showCalculatorModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-[#0B1B2B] border border-white/10 rounded-2xl p-6 md:p-8 w-full max-w-[980px] mx-auto max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between mb-8">
              <div>
                <h2 className="text-2xl font-semibold text-white mb-2">Calculadora de Gerenciamento</h2>
                <p className="text-sm text-white/60">Defina os parâmetros e gere a recomendação.</p>
              </div>
              <Button
                onClick={() => setShowCalculatorModal(false)}
                variant="ghost"
                size="sm"
                className="text-gray-400 hover:text-white p-2"
              >
                ✕
              </Button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Left Column - Form */}
              <div className="space-y-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-white/80 mb-2">Capital ($)</label>
                    <input
                      type="number"
                      value={calculatorData.capital}
                      onChange={(e) => {
                        const newCapital = Number(e.target.value)
                        setCalculatorData({
                          ...calculatorData,
                          capital: newCapital,
                          meta_ganho_dia: newCapital * 0.1,
                          meta_perda_dia: newCapital * 0.1,
                        })
                      }}
                      className="w-full h-12 p-3 bg-[#001433] border border-white/10 rounded-lg text-white focus:border-purple-500 focus:outline-none placeholder:text-white/40"
                      placeholder="20"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-white/80 mb-2">Meta de Ganho ($)</label>
                    <input
                      type="number"
                      value={calculatorData.meta_ganho_dia}
                      onChange={(e) => setCalculatorData({ ...calculatorData, meta_ganho_dia: Number(e.target.value) })}
                      className="w-full h-12 p-3 bg-[#001433] border border-white/10 rounded-lg text-white focus:border-purple-500 focus:outline-none placeholder:text-white/40"
                      placeholder="2"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-white/80 mb-2">Stop Loss ($)</label>
                    <input
                      type="number"
                      value={calculatorData.meta_perda_dia}
                      onChange={(e) => setCalculatorData({ ...calculatorData, meta_perda_dia: Number(e.target.value) })}
                      className="w-full h-12 p-3 bg-[#001433] border border-white/10 rounded-lg text-white focus:border-purple-500 focus:outline-none placeholder:text-white/40"
                      placeholder="2"
                    />
                  </div>
                </div>
              </div>

              {/* Right Column - Results */}
              <div className="space-y-6">
                {calculatorResults && calculatorResults.sequence && calculatorResults.sequence.length > 0 && (
                  <div className="bg-slate-800/30 border border-white/10 rounded-2xl p-6">
                    <h3 className="text-lg font-semibold text-white mb-4">Recomendação</h3>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
                      <div className="bg-slate-800/50 border border-white/10 rounded-xl p-3 text-center">
                        <div className="text-xs uppercase tracking-wide text-white/60 mb-1">Entrada</div>
                        <div className="text-xl font-semibold text-white">
                          $
                          {calculatorResults.entrada_proporcional?.toFixed(2) ||
                            calculatorResults.sequence[0]?.stake?.toFixed(2) ||
                            "0.00"}
                        </div>
                      </div>

                      <div className="bg-slate-800/50 border border-white/10 rounded-xl p-3 text-center">
                        <div className="text-xs uppercase tracking-wide text-white/60 mb-1">Proteções</div>
                        <div className="text-xl font-semibold text-white">
                          {calculatorResults.protecoes ?? (calculatorResults.sequence?.length - 1 || 0)}
                        </div>
                      </div>

                      <div className="bg-slate-800/50 border border-white/10 rounded-xl p-3 text-center">
                        <div className="text-xs uppercase tracking-wide text-white/60 mb-1">Fator</div>
                        <div className="text-xl font-semibold text-white">
                          {calculatorResults.fator_martingale?.toFixed(1) ||
                            calculatorResults.martingaleFactor?.toFixed(1) ||
                            "2.0"}
                          x
                        </div>
                      </div>
                    </div>

                    <p className="text-xs text-white/50 text-center">
                      Entrada proporcional calculada para {calculatorResults.capital_percentage?.toFixed(1) || "N/A"}%
                      do capital.
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-8">
              <Button
                onClick={() => setShowCalculatorModal(false)}
                variant="ghost"
                className="text-white/60 hover:text-white"
              >
                Cancelar
              </Button>
              <Button
                onClick={handleCalculatorSubmit}
                disabled={
                  isCalculating ||
                  !calculatorData.capital ||
                  !calculatorData.meta_ganho_dia ||
                  !calculatorData.meta_perda_dia
                }
                className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white font-semibold px-6"
              >
                {isCalculating ? "Gerando..." : "Gerar Recomendação"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Config Modal */}
      {showConfigModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-[#000000] border border-[#001433] rounded-2xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold bg-gradient-to-r from-white to-purple-200 bg-clip-text text-transparent">
                Configurar Bot
              </h2>
              <Button
                onClick={() => setShowConfigModal(false)}
                variant="ghost"
                size="sm"
                className="text-[#e6e6e6] hover:text-white"
              >
                <X className="w-5 h-5" />
              </Button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-[#e6e6e6] text-sm mb-2">Tempo de Expiração</label>
                <div className="relative">
                  <button
                    onClick={() => setShowExpirationDropdown(!showExpirationDropdown)}
                    className="w-full p-3 rounded-lg border border-[#6044b2] bg-[#001433] text-white text-left flex justify-between items-center hover:border-[#7c5ce0] transition-colors"
                  >
                    <span className="font-medium">
                      {EXPIRATION_OPTIONS.find((opt) => opt.value === selectedExpiration)?.label}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 transition-transform ${showExpirationDropdown ? "rotate-180" : ""}`}
                    />
                  </button>

                  {showExpirationDropdown && (
                    <div className="absolute top-full left-0 right-0 mt-1 bg-[#001433] border border-[#6044b2] rounded-lg shadow-lg z-10">
                      {EXPIRATION_OPTIONS.map((option) => (
                        <button
                          key={option.value}
                          onClick={() => {
                            setSelectedExpiration(option.value)
                            setShowExpirationDropdown(false)
                          }}
                          className={`w-full p-3 text-left hover:bg-[#6044b2]/10 transition-colors first:rounded-t-lg last:rounded-b-lg ${
                            selectedExpiration === option.value
                              ? "bg-[#6044b2]/20 text-white"
                              : "text-gray-300 hover:text-white"
                          }`}
                        >
                          <div className="flex justify-between items-center">
                            <span className="font-medium">{option.label}</span>
                            <span className="text-sm text-gray-400">{option.value}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-[#e6e6e6] text-sm mb-2">Meta de Ganho ($)</label>
                <input
                  type="text"
                  value={botConfig.profitTarget}
                  onChange={handleProfitTargetChange}
                  onBlur={(e) => {
                    const normalizedValue = removeLeadingZeros(e.target.value)
                    setBotConfig({ ...botConfig, profitTarget: normalizedValue === "" ? 0 : Number(normalizedValue) })
                  }}
                  className="w-full bg-[#001433] border border-[#6044b2] rounded-lg px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="block text-[#e6e6e6] text-sm mb-2">StopLoss ($)</label>
                <input
                  type="text"
                  value={botConfig.lossTarget}
                  onChange={handleLossTargetChange}
                  onBlur={(e) => {
                    const normalizedValue = removeLeadingZeros(e.target.value)
                    setBotConfig({ ...botConfig, lossTarget: normalizedValue === "" ? 0 : Number(normalizedValue) })
                  }}
                  className="w-full bg-[#001433] border border-[#6044b2] rounded-lg px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="block text-[#e6e6e6] text-sm mb-2">Valor da Entrada ($)</label>
                <input
                  type="text"
                  value={botConfig.initialAmount}
                  onChange={handleInitialAmountChange}
                  onBlur={(e) => {
                    const normalizedValue = removeLeadingZeros(e.target.value)
                    const numValue = normalizedValue === "" ? 0 : Number(normalizedValue)
                    const finalValue = numValue < 5 ? 5 : numValue
                    setBotConfig({ ...botConfig, initialAmount: finalValue })
                  }}
                  className="w-full bg-[#001433] border border-[#6044b2] rounded-lg px-3 py-2 text-white"
                />
                <p className="text-xs text-[#e6e6e6]/60 mt-1">Valor mínimo: R$ 5,00</p>
              </div>

              <div>
                <label className="block text-[#e6e6e6] text-sm mb-2">Número de Proteções</label>
                <input
                  type="text"
                  min="1"
                  max="10"
                  value={botConfig.martingaleCount}
                  onChange={handleMartingaleCountChange}
                  onBlur={(e) => {
                    const normalizedValue = removeLeadingZeros(e.target.value)
                    setBotConfig({
                      ...botConfig,
                      martingaleCount: normalizedValue === "" ? 0 : Number(normalizedValue),
                    })
                  }}
                  className="w-full bg-[#001433] border border-[#6044b2] rounded-lg px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="block text-[#e6e6e6] text-sm mb-2">Fator Martingale</label>
                <input
                  type="text"
                  step="0.1"
                  min="1.1"
                  max="5.0"
                  value={botConfig.martingaleFactor}
                  onChange={handleMartingaleFactorChange}
                  onBlur={(e) => {
                    const normalizedValue = removeLeadingZeros(e.target.value)
                    setBotConfig({
                      ...botConfig,
                      martingaleFactor: normalizedValue === "" ? 0 : Number(normalizedValue),
                    })
                  }}
                  className="w-full bg-[#001433] border border-[#6044b2] rounded-lg px-3 py-2 text-white"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <Button
                onClick={() => setShowConfigModal(false)}
                className="flex-1 bg-transparent border border-white text-white hover:bg-white hover:text-black transition-colors rounded-lg"
              >
                Cancelar
              </Button>
              <Button
                onClick={() => {
                  startBot(botConfig)
                  setShowConfigModal(false)
                }}
                className="flex-1 bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-700 hover:to-purple-600 text-white"
              >
                Confirmar
              </Button>
            </div>
          </div>
        </div>
      )}

      {showGoalPopup && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-gradient-to-br from-[#0f1b2e] to-[#1a2332] rounded-2xl p-6 max-w-sm w-full mx-4 border border-gray-700 shadow-2xl">
            <div className="text-center">
              {goalPopupType === "profit" ? (
                <>
                  <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <TrendingUp className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold bg-gradient-to-r from-green-400 to-emerald-500 bg-clip-text text-transparent mb-2">
                    Parabéns! 🎉
                  </h3>
                  <p className="text-white text-lg font-semibold mb-2">Meta de Ganho Atingida!</p>
                  <p className="text-green-400 text-xl font-bold mb-4">Lucro: R${finalProfit !== null ? Math.abs(finalProfit).toFixed(2) : goalPopupAmount.toFixed(2)}</p>
                  <p className="text-gray-300 text-sm mb-6">
                    Excelente trabalho! Você alcançou sua meta de lucro com sucesso.
                  </p>
                </>
              ) : (
                <>
                  <div className="w-16 h-16 bg-gradient-to-r from-orange-500 to-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <TrendingDown className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold bg-gradient-to-r from-orange-400 to-red-500 bg-clip-text text-transparent mb-2">
                    Meta de Perda Atingida
                  </h3>
                  <p className="text-white text-lg font-semibold mb-2">Limite de Risco Alcançado</p>
                  <p className="text-red-400 text-xl font-bold mb-4">Perda: R${finalProfit !== null ? Math.abs(finalProfit).toFixed(2) : goalPopupAmount.toFixed(2)}</p>
                  <p className="text-gray-300 text-sm mb-6">
                    Não saia do gerenciamento de risco. Analise sua estratégia e volte a operar quando estiver
                    preparado.
                  </p>
                </>
              )}

              <Button
                onClick={() => setShowGoalPopup(false)}
                className={`w-full py-3 rounded-xl font-semibold text-white transition-all duration-200 ${
                  goalPopupType === "profit"
                    ? "bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
                    : "bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700"
                }`}
              >
                Entendi
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Balance Popup - Updated to show different messages based on balance */}
      {showInsufficientBalancePopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" aria-modal="true" role="dialog">
          <div className="absolute inset-0 bg-black/60" onClick={() => setShowInsufficientBalancePopup(false)} />
          <div className="relative z-10 w-full max-w-md rounded-2xl border border-red-900/20 bg-gradient-to-b from-slate-900 to-slate-800 p-6 shadow-2xl">
            <div className="flex flex-col items-center text-center">
              <div className="mb-4 rounded-full bg-red-900/20 p-4">
                <svg
                  className="h-12 w-12 text-red-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                  />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-white mb-2">
                {balancePopupType === "zero" ? "Saldo Necessário" : "Saldo Insuficiente"}
              </h3>
              <p className="text-gray-400 mb-4">
                {balancePopupType === "zero" ? (
                  <>
                    Para utilizar o Bot Autom��tico, é necessário ter saldo disponível na corretora para realizar as
                    operações.
                  </>
                ) : (
                  <>
                    Para utilizar o Bot Automático, é necessário ter um saldo mínimo de{" "}
                    <span className="text-green-400 font-bold">R$ 300,00</span> na sua conta.
                  </>
                )}
              </p>

              <div className="flex gap-3">
                <Button
                  onClick={() => setShowInsufficientBalancePopup(false)}
                  className="flex-1 bg-slate-700 hover:bg-slate-600 text-white"
                >
                  Entendi
                </Button>
                <Button
                  onClick={() => {
                    setShowInsufficientBalancePopup(false)
                    window.open("https://zyrooption.com/register", "_blank")
                  }}
                  className="flex-1 bg-green-600 hover:bg-green-500 text-white"
                >
                  Depositar
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Safety Pro Modal */}
      {showSafetyProModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" aria-modal="true" role="dialog">
          {/* backdrop */}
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

              {/* CHANGE STARTS HERE */}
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
              {/* CHANGE ENDS HERE */}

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

      <PixPaymentModal
        isOpen={showPixPayment}
        onClose={() => setShowPixPayment(false)}
        productId="safety-pro"
        productName="Safety Pro"
        productPrice={97.0}
        onPaymentSuccess={() => {
          // TODO: Ativar Safety Pro para o usuário
          alert("Safety Pro ativado com sucesso!") // Using alert as toast is not available in this context
          setShowPixPayment(false)
        }}
      />

      {/* Fixed progress bar calculation to use actual expiration seconds */}
      <div className="bg-[#0a1628]/50 backdrop-blur-sm rounded-2xl border border-gray-700/50 p-6"></div>

        {showUpgradePopup && <UpgradePopup />}
      </div>
    )
  }
