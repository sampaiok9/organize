"use client"

import { useState, useEffect } from "react"
import {
  Play,
  CandlestickChartIcon,
  TrendingUp,
  GraduationCap,
  Bell,
  Home,
  ShoppingBag,
  Bot,
  Rocket,
  DollarSign,
  X,
  ChevronDown,
  Lock,
  Clock,
  ArrowUpCircleIcon,
  BarChart3,
  Settings,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { AreaChart, Area, XAxis, YAxis, ResponsiveContainer, Tooltip } from "recharts"
import { LanguageSelector } from "@/components/language-selector"
import { useTranslations } from "@/lib/i18n/use-translations"
import { useRouter } from "next/navigation"

interface Wallet {
  id?: string // Added for potential API response mapping
  tenantId?: string // Added for potential API response mapping
  influencer?: boolean // Added for potential API response mapping
  userId?: string // Added for potential API response mapping
  type: "REAL" | "DEMO" | "BONUS"
  balance: number
  rolloverBalance: number
  totalRollover: number
  createdAt: string
  updatedAt: string
  bonus?: number // Added for bonus field
}

// Added for VIP status
interface VipStatus {
  isVip: boolean
  balance: number
}

export default function Dashboard() {
  const { t } = useTranslations()
  const router = useRouter()

  const [wallets, setWallets] = useState<Wallet[]>([])
  const [selectedWallet, setSelectedWallet] = useState<"DEMO" | "REAL">("REAL")
  const [showBalanceSelector, setShowBalanceSelector] = useState(false)
  const [tickerPrices, setTickerPrices] = useState(Array(12).fill(5.4))
  const [isUpdating, setIsUpdating] = useState(false)
  const [lastUpdateTime, setLastUpdateTime] = useState<Date>(new Date())
  const [hasToken, setHasToken] = useState(false)
  const [tokenError, setTokenError] = useState<string | null>(null)
  const [liveState, setLiveState] = useState<{ url: string | null; source: string | null; updatedAt: number | null }>({
    url: null,
    source: null,
    updatedAt: null,
  })
  const [dailyProfitMultiplier, setDailyProfitMultiplier] = useState(1)
  const [userProfitMultipliers, setUserProfitMultipliers] = useState([1, 1, 1])
  const [fixedProfitValues, setFixedProfitValues] = useState([
    2847 + Math.floor(Math.random() * 200),
    1923 + Math.floor(Math.random() * 200),
    1456 + Math.floor(Math.random() * 200),
  ])
  const [chartData, setChartData] = useState([
    { time: "00:00", value: 12.5 },
    { time: "04:00", value: 15.2 },
    { time: "08:00", value: 18.7 },
    { time: "12:00", value: 22.1 },
    { time: "16:00", value: 19.8 },
    { time: "20:00", value: 25.3 },
    { time: "24:00", value: 28.6 },
  ])
  const [showCouponPopup, setShowCouponPopup] = useState(false)
  const [dontShowAgain, setDontShowAgain] = useState(false)
  const [topUsers, setTopUsers] = useState<Array<{ name: string; avatar: string; trophy: string }>>([])
  const [currentHour, setCurrentHour] = useState(new Date().getHours())

  // Added for VIP status
  const [vipStatus, setVipStatus] = useState<VipStatus | null>(null)
  const [showVipModal, setShowVipModal] = useState(false)
  const [showWaitingModal, setShowWaitingModal] = useState(false)
  const [waitingCountdown, setWaitingCountdown] = useState("")

  const handleLiveClick = () => {
    // Placeholder for handleLiveClick logic
    console.log("Live clicked")
  }

  useEffect(() => {
    if (typeof window === "undefined") return

    const hideCouponPopup = localStorage.getItem("hideCouponPopup")

    if (hideCouponPopup === "true") {
      return
    }

    const timer = setTimeout(() => {
      setShowCouponPopup(true)
    }, 2000)

    return () => {
      clearTimeout(timer)
    }
  }, [])

  // VIP status is now loaded from batch endpoint in fetchUserProfile

  const calculateDailyProfitCycle = () => {
    const now = new Date()
    const hours = now.getHours()
    const minutes = now.getMinutes()

    // Calculate total minutes since midnight
    const totalMinutesSinceMidnight = hours * 60 + minutes

    // Calculate which 3-minute interval we're in (0 to 479)
    const threeMinuteInterval = Math.floor(totalMinutesSinceMidnight / 3)

    // Total 3-minute intervals in a day: 480 (1440 minutes / 3)
    const totalIntervals = 480

    // Calculate progress through the day (0 to 1)
    const progress = threeMinuteInterval / totalIntervals

    // Start value: 15.9k, End value: 97.3k
    const startValue = 15900
    const endValue = 97300

    // Linear interpolation
    const currentValue = startValue + (endValue - startValue) * progress

    return currentValue
  }

  useEffect(() => {
    if (typeof window === "undefined") return

    // Unified fetch using batch endpoint - combines wallets, userData, vipStatus, and safetyPro
    const fetchUserProfile = async () => {
      try {
        setIsUpdating(true)
        setTokenError(null)

        const token = localStorage.getItem("mybroker_token")

        if (!token) {
          router.push("/token")
          return
        }

        setHasToken(true)

        const { fetchWithTokenRefresh } = await import("@/lib/tokenRefresh")

        // Use new batch endpoint instead of individual calls
        const response = await fetchWithTokenRefresh("/api/user/profile", {
          method: "GET",
        })

        if (response.ok) {
          const profileData = await response.json()
          
          // Extract wallets from batch response
          const walletsData = profileData.wallets
          if (Array.isArray(walletsData) && walletsData.length > 0) {
            const apiWallet = walletsData[0]
            const mappedWallets: Wallet[] = [
              {
                type: "REAL",
                balance: apiWallet.balance || 0,
                bonus: apiWallet.bonus || 0,
                rolloverBalance: apiWallet.rollover_completed || 0,
                totalRollover: apiWallet.rollover_required || 0,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
              },
              {
                type: "DEMO",
                balance: apiWallet.demo_balance || 0,
                bonus: 0,
                rolloverBalance: 0,
                totalRollover: 0,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
              },
            ]
            setWallets(mappedWallets)
          } else {
            setWallets([])
          }
          
          // Extract VIP status from batch response
          if (profileData.vipStatus) {
            setVipStatus({
              isVip: profileData.vipStatus.isVip,
              balance: profileData.vipStatus.balance,
            })
          }
          
          setLastUpdateTime(new Date())
        } else {
          // Error handling
          if (response.status === 401 || response.status === 403) {
            const { clearSession } = await import("@/lib/tokenRefresh")
            clearSession()
            setHasToken(false)
            router.push("/token")
            return
          } else if (response.status >= 500) {
            setTokenError("Erro temporário no servidor. Tentando novamente...")
          } else {
            setTokenError("Erro ao conectar com a corretora. Verifique sua conexão.")
          }
          setWallets([])
        }
      } catch (error) {
        console.error("Profile fetch error:", error)
        setTokenError("Erro de conexão. Tentando novamente...")
      } finally {
        setTimeout(() => setIsUpdating(false), 500)
      }
    }

    fetchUserProfile()
    const interval = setInterval(fetchUserProfile, 300000) // Batch call every 5 minutes
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    if (typeof window === "undefined") return

    const fetchLiveState = async () => {
      try {
        const controller = new AbortController()
        const timeoutId = setTimeout(() => controller.abort(), 5000) // 5 second timeout

        const response = await fetch("/api/live/public", { signal: controller.signal })
        clearTimeout(timeoutId)

        if (response.ok) {
          const data = await response.json()
          setLiveState(data)
        }
      } catch (error) {
        console.error("[v0] Error fetching live state:", error)
      }
    }

    fetchLiveState()

    const pollInterval = setInterval(fetchLiveState, 60000) // Increased from 30s to 60s to reduce API calls

    return () => {
      clearInterval(pollInterval)
    }
  }, [])

  // Removed SSE logic as it's replaced by polling /api/live/public

  const timeAgo = (ts: number | null): string => {
    if (!ts) return ""
    const s = Math.floor((Date.now() - ts) / 1000)
    if (s < 60) return `${s}s atrás`
    const m = Math.floor(s / 60)
    if (m < 60) return `${m}m atrás`
    const h = Math.floor(m / 60)
    return `${h}h atrás`
  }

  useEffect(() => {
    if (typeof window === "undefined") return

    const updateProfitValues = () => {
      // Update daily profit multiplier (0.8 to 1.3 range for variation)
      setDailyProfitMultiplier(0.8 + Math.random() * 0.5)

      setChartData((prev) =>
        prev.map((point) => ({
          ...point,
          value: point.value * (0.9 + Math.random() * 0.2), // Vary by ±10%
        })),
      )
    }

    const updateUserProfits = () => {
      setUserProfitMultipliers([
        0.9 + Math.random() * 0.4, // 0.9 to 1.3
        0.8 + Math.random() * 0.4, // 0.8 to 1.2
        0.7 + Math.random() * 0.4, // 0.7 to 1.1
      ])

      setFixedProfitValues([
        2847 + Math.floor(Math.random() * 200),
        1923 + Math.floor(Math.random() * 200),
        1456 + Math.floor(Math.random() * 200),
      ])
    }

    const checkHourChange = () => {
      const newHour = new Date().getHours()
      if (newHour !== currentHour) {
        console.log("[v0] Hour changed from", currentHour, "to", newHour, "- Updating traders")
        setCurrentHour(newHour)
      }
    }

    // Update immediately on mount
    updateProfitValues()
    updateUserProfits()

    console.log("[v0] Initial hour:", currentHour)
    console.log("[v0] Setting up hour check interval (every minute)")

    // Daily profit updates every 30 minutes (1800000 milliseconds)
    const dailyProfitInterval = setInterval(updateProfitValues, 1800000)

    // User profit updates every 30 minutes (1800000 milliseconds)
    const userProfitInterval = setInterval(updateUserProfits, 1800000)

    const hourCheckInterval = setInterval(checkHourChange, 60000) // Check every minute

    return () => {
      clearInterval(dailyProfitInterval)
      clearInterval(userProfitInterval)
      clearInterval(hourCheckInterval)
      console.log("[v0] Cleared all intervals")
    }
  }, [currentHour])

  const calculateCountdown = () => {
    const now = new Date()
    const brtOffset = -3 * 60 // BRT is UTC-3
    const utcNow = now.getTime() + now.getTimezoneOffset() * 60000
    const brtNow = new Date(utcNow + brtOffset * 60000)

    const target = new Date(brtNow)
    target.setHours(10, 15, 0, 0)

    // If past 10:15 today, target tomorrow
    if (brtNow > target) {
      target.setDate(target.getDate() + 1)
    }

    const diff = target.getTime() - brtNow.getTime()
    const hours = Math.floor(diff / (1000 * 60 * 60))
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
    const seconds = Math.floor((diff % (1000 * 60)) / 1000)

    return `${hours}h ${minutes}m ${seconds}s`
  }

  useEffect(() => {
    if (!showWaitingModal) return

    const updateCountdown = () => {
      setWaitingCountdown(calculateCountdown())
    }

    updateCountdown()
    const interval = setInterval(updateCountdown, 1000)

    return () => clearInterval(interval)
  }, [showWaitingModal])

  useEffect(() => {
    if (!showWaitingModal) return

    const checkForLink = async () => {
      try {
        const response = await fetch("/api/live/public")
        if (response.ok) {
          const data = await response.json()
          if (data.url) {
            setLiveState(data)
            // Show success message and redirect
            setTimeout(() => {
              window.open(data.url, "_blank")
              setShowWaitingModal(false)
            }, 3000)
          }
        }
      } catch (error) {
        console.error("[v0] Error checking for live link:", error)
      }
    }

    // Check every 30 seconds
    const interval = setInterval(checkForLink, 30000)
    return () => clearInterval(interval)
  }, [showWaitingModal])

  const currentBalance = wallets
    .filter((wallet) => wallet.type === selectedWallet)
    .reduce((sum, wallet) => sum + wallet.balance + (wallet.bonus || 0), 0)

  const selectedWalletData = wallets.find((wallet) => wallet.type === selectedWallet)
  const displayCurrency = "R$"

  const hasRealWallet = wallets.some((wallet) => wallet.type === "REAL")
  const hasDemoWallet = wallets.some((wallet) => wallet.type === "DEMO")

  const dailyProfitValue = calculateDailyProfitCycle()

  const maleNames = [
    "Bruno Costa",
    "Carlos Oliveira",
    "Eduardo Lima",
    "Gabriel Alves",
    "Igor Pereira",
    "Kevin Souza",
    "Marcos Ribeiro",
    "Otavio Dias",
    "Quintino Barros",
    "Samuel Torres",
    "Ulisses Cardoso",
    "Wagner Lopes",
    "Yuri Machado",
    "Alberto Farias",
    "Cesar Vieira",
    "Elias Correia",
    "Gustavo Mendes",
    "Ivan Carvalho",
    "Kleber Nascimento",
    "Mateus Andrade",
    "Orlando Ramos",
    "Quirino Duarte",
    "Sergio Azevedo",
    "Umberto Coelho",
    "William Paiva",
    "Yago Siqueira",
    "Adriano Caldeira",
    "Caio Evangelista",
    "Emilio Guimaraes",
    "Gilberto Sampaio",
    "Ivo Medeiros",
    "Kleiton Miranda",
    "Murilo Pacheco",
    "Osvaldo Macedo",
    "Quintero Veloso",
    "Silvio Amaral",
    "Ulrich Dantas",
    "Wesley Franco",
    "Zeca Iglesias",
    "Armando Jardim",
    "Claudio Leal",
    "Evandro Nery",
    "Geraldo Peixoto",
    "Ismael Rodrigues",
    "Kleber Taveira",
    "Mauro Viana",
    "Olavo Yamamoto",
    "Quirino Abreu",
    "Saulo Camargo",
    "Ulisses Espinoza",
    "Andre Santos",
    "Bernardo Silva",
    "Cristiano Rocha",
    "Diego Ferreira",
    "Fabricio Lima",
    "Henrique Alves",
    "Joao Pereira",
    "Leonardo Costa",
    "Miguel Torres",
    "Nicolas Dias",
    "Pedro Gomes",
    "Rafael Souza",
    "Thiago Martins",
    "Vinicius Cruz",
    "Alexandre Barros",
    "Daniel Campos",
    "Felipe Ribeiro",
    "Guilherme Nunes",
    "Lucas Cardoso",
    "Rodrigo Pinto",
  ]

  const femaleNames = [
    "Ana Silva",
    "Diana Santos",
    "Fernanda Rocha",
    "Helena Martins",
    "Julia Ferreira",
    "Larissa Gomes",
    "Natalia Cruz",
    "Patricia Moura",
    "Rafaela Campos",
    "Tatiana Nunes",
    "Vanessa Pinto",
    "Ximena Reis",
    "Zara Monteiro",
    "Beatriz Cunha",
    "Debora Araujo",
    "Fabiana Teixeira",
    "Heloisa Barbosa",
    "Joana Freitas",
    "Luciana Moreira",
    "Nicole Batista",
    "Priscila Castro",
    "Renata Fonseca",
    "Thais Borges",
    "Viviane Melo",
    "Xuxa Tavares",
    "Zilda Vargas",
    "Bianca Nogueira",
    "Daniela Prado",
    "Flavia Resende",
    "Hortencia Queiroz",
    "Jaqueline Santana",
    "Luana Uchoa",
    "Nara Xavier",
    "Penelope Zanetti",
    "Rosa Bicalho",
    "Tania Delgado",
    "Vera Figueiredo",
  ]

  const allNames = [...maleNames, ...femaleNames]

  const getRotatingTopUsers = () => {
    const now = new Date()
    const dayOfMonth = now.getDate()
    const month = now.getMonth()
    const year = now.getFullYear()
    const hour = now.getHours() // 0-23

    // This ensures each hour shows different names (72 different combinations per day)
    const seed = year * 1000 + month * 100 + dayOfMonth * 10 + hour

    console.log("[v0] Calculating topUsers with seed:", seed, "hour:", hour, "day:", dayOfMonth)

    const getSeededRandom = (index: number) => {
      const x = Math.sin(seed + index) * 10000
      return x - Math.floor(x)
    }

    const selectedIndices: number[] = []
    for (let i = 0; i < 3; i++) {
      let randomIndex
      do {
        randomIndex = Math.floor(getSeededRandom(i * 7) * allNames.length)
      } while (selectedIndices.includes(randomIndex))
      selectedIndices.push(randomIndex)
    }

    return selectedIndices.map((nameIndex, position) => {
      const name = allNames[nameIndex]
      const isMale = maleNames.includes(name)
      const gender = isMale ? "men" : "women"
      const photoId = Math.floor(getSeededRandom(nameIndex + 200) * 100) + 1

      return {
        name,
        avatar: `https://randomuser.me/api/portraits/${gender}/${photoId}.jpg`,
        trophy: position === 0 ? "🥇" : position === 1 ? "🥈" : "🥉",
      }
    })
  }

  useEffect(() => {
    console.log("[v0] Hour changed to:", currentHour, "- Recalculating topUsers")
    const newTopUsers = getRotatingTopUsers()
    console.log(
      "[v0] New topUsers calculated:",
      newTopUsers.map((u) => u.name),
    )
    setTopUsers(newTopUsers)
  }, [currentHour])

  const handleDisconnect = () => {
    localStorage.removeItem("mybroker_token")
    setHasToken(false)
    setWallets([])
    setTokenError(null)
    window.location.href = "/token"
  }

  const handleRetryConnection = () => {
    setTokenError(null)
    window.location.reload()
  }

  const getCurrentDate = () => {
    const today = new Date()
    const day = String(today.getDate()).padStart(2, "0")
    const month = String(today.getMonth() + 1).padStart(2, "0")
    const year = today.getFullYear()
    return `${day}/${month}/${year}`
  }

  const handleClosePopup = () => {
    if (dontShowAgain) {
      localStorage.setItem("hideCouponPopup", "true")
    }
    setShowCouponPopup(false)
  }

  const handleMobileNavClick = (href: string) => {
    router.push(href)
  }

  return (
    <div className="min-h-screen bg-[#0a1628] text-white flex">
      {/* Left Sidebar */}
      <div className="w-16 bg-[#0f1b2e] p-4 hidden lg:flex flex-col items-center space-y-6 border-r border-gray-700">
        <nav className="flex flex-col space-y-4">
          <Link
            href="/"
            className="group relative p-3 rounded-xl bg-gradient-to-br from-slate-800 via-purple-900/80 to-slate-900 text-white shadow-lg hover:from-slate-700 hover:via-purple-800/80 hover:to-slate-800 transition-all duration-200 hover:scale-105"
          >
            <Home className="w-6 h-6" />
            <div className="absolute left-full ml-3 top-1/2 -translate-y-1/2 bg-gray-900 text-white px-3 py-2 rounded-lg text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50 shadow-xl border border-gray-700">
              {t("nav.dashboard")}
              <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-gray-900"></div>
            </div>
          </Link>

          <button
            onClick={handleLiveClick}
            className="group relative p-3 rounded-xl text-gray-400 hover:text-white hover:bg-[#1a2332] transition-all duration-200 hover:scale-105"
          >
            <Play className="w-6 h-6" />
            <div className="absolute left-full ml-3 top-1/2 -translate-y-1/2 bg-gray-900 text-white px-3 py-2 rounded-lg text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50 shadow-xl border border-gray-700">
              Live diária
              <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-gray-900"></div>
            </div>
          </button>

          <Link
            href="/bots"
            className="group relative p-3 rounded-xl text-gray-400 hover:text-white hover:bg-[#1a2332] transition-all duration-200 hover:scale-105"
          >
            <Bot className="w-6 h-6" />
            <div className="absolute left-full ml-3 top-1/2 -translate-y-1/2 bg-gray-900 text-white px-3 py-2 rounded-lg text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50 shadow-xl border border-gray-700">
              {t("nav.operate")}
              <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-gray-900"></div>
            </div>
          </Link>

          {/* CHANGE: Substituindo botão Play/Ao vivo por Link para Gerenciamento */}
          <Link
            href="/gerenciamento"
            className="group relative p-3 rounded-xl text-gray-400 hover:text-white hover:bg-[#1a2332] transition-all duration-200 hover:scale-105"
          >
            <BarChart3 className="w-6 h-6" />
            <div className="absolute left-full ml-3 top-1/2 -translate-y-1/2 bg-gray-900 text-white px-3 py-2 rounded-lg text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50 shadow-xl border border-gray-700">
              {t("nav.management")}
              <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-gray-900"></div>
            </div>
          </Link>

          <Link
            href="/area-de-membros"
            className="group relative p-3 rounded-xl text-gray-400 hover:text-white hover:bg-[#1a2332] transition-all duration-200 hover:scale-105"
          >
            <GraduationCap className="w-6 h-6" />
            <div className="absolute left-full ml-3 top-1/2 -translate-y-1/2 bg-gray-900 text-white px-3 py-2 rounded-lg text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50 shadow-xl border border-gray-700">
              {t("nav.training")}
              <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-gray-900"></div>
            </div>
          </Link>

          <Link
            href="/sinais"
            className="group relative p-3 rounded-xl text-gray-400 hover:text-white hover:bg-[#1a2332] transition-all duration-200 hover:scale-105"
          >
            <Bell className="w-6 h-6" />
            <div className="absolute left-full ml-3 top-1/2 -translate-y-1/2 bg-gray-900 text-white px-3 py-2 rounded-lg text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50 shadow-xl border border-gray-700">
              {t("nav.signals")}
              <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-gray-900"></div>
            </div>
          </Link>

          <Link
            href="/marketplace"
            className="group relative p-3 rounded-xl text-gray-400 hover:text-white hover:bg-[#1a2332] transition-all duration-200 hover:scale-105"
          >
            <ShoppingBag className="w-6 h-6" />
            <div className="absolute left-full ml-3 top-1/2 -translate-y-1/2 bg-gray-900 text-white px-3 py-2 rounded-lg text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50 shadow-xl border border-gray-700">
              {t("nav.marketplace")}
              <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-gray-900"></div>
            </div>
          </Link>

          {/* CHANGE: Link para formulário de cadastro */}
          <Link
            href="/formulario"
            className="group relative p-3 rounded-xl text-gray-400 hover:text-white hover:bg-[#1a2332] transition-all duration-200 hover:scale-105"
          >
            <ArrowUpCircleIcon className="w-6 h-6" />
            <div className="absolute left-full ml-3 top-1/2 -translate-y-1/2 bg-gray-900 text-white px-3 py-2 rounded-lg text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50 shadow-xl border border-gray-700">
              Cadastro Alavancagem
              <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-gray-900"></div>
            </div>
          </Link>
        </nav>

        <div className="mt-auto">
          <button className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-[#1a2332]"></button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-700">
          <div className="flex items-center gap-4">
            <img
              src="/logo-apollo.png"
              alt="Apollo"
              className="h-12 w-auto object-contain"
              style={{ imageRendering: "crisp-edges" }}
            />
          </div>

          <div className="flex items-center gap-4">
            <LanguageSelector />
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 p-3 pb-24 lg:pb-3">
          {/* Hero Section */}
          <div className="mb-4">
            <h1 className="text-3xl font-bold mb-2 text-balance text-left font-sans">{t("dashboard.welcome")}</h1>
            <p className="text-gray-400 text-base text-left">{t("dashboard.subtitle")}</p>
          </div>

          {/* Bottom Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            {/* Saldo Atual */}
            <div className="bg-[#1a2332] rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <h3 className="text-gray-300 text-sm font-bold">{t("dashboard.currentBalance")}</h3>
                  {vipStatus && (
                    <>
                      {vipStatus.isVip ? (
                        <div className="flex items-center gap-1.5 bg-gradient-to-r from-yellow-600/20 to-amber-600/20 border border-yellow-500/40 rounded-full px-3 py-1">
                          <svg className="w-3.5 h-3.5 text-yellow-400" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                          </svg>
                          <span className="text-xs font-bold text-yellow-400">VIP</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 bg-gray-600/20 border border-gray-500/40 rounded-full px-3 py-1">
                          <Lock className="w-3.5 h-3.5 text-gray-400" />
                          <span className="text-xs font-bold text-gray-400">FREE</span>
                        </div>
                      )}
                    </>
                  )}
                </div>
                <div className="w-8 h-8 bg-green-500/20 rounded-full flex items-center justify-center">
                  <DollarSign className="w-4 h-4 text-green-400" />
                </div>
              </div>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <div className="text-2xl font-bold text-white mb-1 font-sans">
                    {displayCurrency}{" "}
                    {currentBalance.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                </div>
              </div>

              <div className="mb-4">
                {!hasToken || tokenError ? (
                  <>
                    <div className="flex items-center gap-2 bg-gray-600/20 border border-gray-600/30 rounded-lg p-3 mb-3">
                      <div className="w-5 h-5 bg-gray-600 rounded-full flex items-center justify-center">
                        <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <circle cx="12" cy="12" r="10" />
                          <path d="M6 6l12 12L19 7" />
                        </svg>
                      </div>
                      <span className="text-gray-400 text-sm font-medium">{t("dashboard.disconnected")}</span>
                    </div>
                    <Button
                      onClick={() => (window.location.href = "/token")}
                      className="w-full bg-green-600 hover:bg-green-700 text-white py-3 text-sm font-medium rounded-lg transition-colors"
                    >
                      {t("dashboard.connectAccount")}
                    </Button>
                    {tokenError && <p className="text-red-400 text-xs mt-2">{tokenError}</p>}
                  </>
                ) : (
                  <>
                    <div className="flex items-center gap-2 bg-green-600/20 border border-green-600/30 rounded-lg p-3 mb-3">
                      <div className="w-5 h-5 bg-green-600 rounded-full flex items-center justify-center">
                        <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                      <span className="text-green-300 text-sm font-medium">{t("dashboard.connected")}</span>
                    </div>
                    <Button
                      onClick={handleDisconnect}
                      className="w-full bg-red-600 hover:bg-red-700 text-white py-3 text-sm font-medium rounded-lg transition-colors"
                    >
                      {t("dashboard.disconnect")}
                    </Button>
                  </>
                )}
              </div>
            </div>

            {/* Lucro Diário dos Usuários */}
            <div className="bg-[#1a2332] rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-gray-300 text-sm font-bold">{t("dashboard.dailyProfit")}</h3>
                <div className="w-8 h-8 bg-green-500/20 rounded-full flex items-center justify-center">
                  <TrendingUp className="w-4 h-4 text-green-400" />
                </div>
              </div>

              <div className="text-3xl font-bold text-green-400 mb-2 font-sans">
                R${dailyProfitValue >= 1000 ? `${(dailyProfitValue / 1000).toFixed(1)}k` : dailyProfitValue.toFixed(0)}
              </div>
              <div className="flex items-center gap-2 mb-4">
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  <span className="text-xs text-green-400 font-medium font-sans">
                    +{(dailyProfitMultiplier * 12.5).toFixed(1)}% hoje
                  </span>
                </div>
              </div>

              <div className="h-20 mt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="profitGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#4ade80" stopOpacity={0.25} />
                        <stop offset="100%" stopColor="#4ade80" stopOpacity={0.05} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="time" axisLine={false} tickLine={false} tick={false} />
                    <YAxis hide />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          return (
                            <div className="bg-gray-900 border border-green-400/30 rounded-lg px-3 py-2 shadow-xl">
                              <p className="text-green-400 text-sm font-bold">R${payload[0].value?.toFixed(1)}k</p>
                            </div>
                          )
                        }
                        return null
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="value"
                      stroke="#4ade80"
                      strokeWidth={2}
                      fill="url(#profitGradient)"
                      dot={false}
                      activeDot={{ r: 4, fill: "#4ade80", strokeWidth: 2, stroke: "#1a2332" }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Top Users */}
            <div className="bg-[#1a2332] rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-gray-300 text-sm font-bold">{t("dashboard.topTraders")}</h3>
                <div className="w-8 h-8 bg-yellow-600 rounded-full flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                  </svg>
                </div>
              </div>
              <div className="space-y-3">
                {topUsers.map((user, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{user.trophy}</span>
                        <span className="text-xs font-bold text-gray-400">#{index + 1}</span>
                      </div>
                      <div className="w-8 h-8 rounded-full overflow-hidden">
                        <img
                          src={user.avatar || "/placeholder.svg"}
                          alt={user.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-sm font-medium text-white">{user.name}</span>
                        <span className="text-xs text-gray-400">
                          +R${(fixedProfitValues[index] * userProfitMultipliers[index]).toFixed(0)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Main Cards Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
            {/* Aulas Card */}
            <div className="bg-gradient-to-br from-slate-800 via-purple-900/80 to-slate-900 rounded-3xl p-8 relative overflow-hidden min-h-[320px] shadow-2xl">
              <div
                className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-40"
                style={{
                  backgroundImage: "url('/images/thumbnails/thumbnail-aulas.png')",
                }}
              ></div>
              <div className="absolute inset-0 bg-gradient-to-br from-purple-800/10 via-transparent to-slate-800/20"></div>
              {/* Background pattern overlay */}
              <div className="absolute top-4 right-4 w-32 h-32 bg-purple-600/10 rounded-full blur-3xl"></div>
              <div className="absolute bottom-4 left-4 w-24 h-24 bg-slate-600/10 rounded-full blur-2xl"></div>

              <div className="relative z-10 h-full flex flex-col justify-between">
                <div className="text-center mb-8">
                  {/* 3D-style card container */}
                  <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-slate-700 to-purple-800 rounded-2xl flex items-center justify-center transform rotate-12 shadow-2xl border border-purple-600/30 relative">
                    <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent rounded-2xl"></div>
                    <GraduationCap className="w-12 h-12 text-white relative z-10" />
                    {/* 3D depth effect */}
                    <div className="absolute -bottom-1 -right-1 w-full h-full bg-slate-800/60 rounded-2xl -z-10"></div>
                  </div>
                  <h2 className="text-5xl font-bold text-white mb-3 tracking-tight">{t("dashboard.lessons")}</h2>
                  <p className="text-purple-300/80 text-base font-bold">{t("dashboard.lessonsSubtitle")}</p>
                </div>
                <Link href="/area-de-membros">
                  <Button className="w-full bg-gradient-to-r from-purple-700 to-slate-700 hover:from-purple-600 hover:to-slate-600 text-white py-5 text-xl font-bold rounded-2xl shadow-xl transition-all duration-300 hover:shadow-2xl hover:scale-105 border border-purple-600/30">
                    {t("dashboard.accessHere")}
                  </Button>
                </Link>
              </div>
            </div>

            {/* Alavancagem Card */}
            <Link href="/formulario">
              <div className="bg-gradient-to-br from-slate-800 via-purple-900/80 to-slate-900 rounded-3xl p-8 relative overflow-hidden min-h-[320px] shadow-2xl cursor-pointer hover:scale-[1.02] transition-transform duration-300">
                <div
                  className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-40"
                  style={{
                    backgroundImage: "url('/images/thumbnails/thumbnail-alavancagem.png')",
                  }}
                ></div>
                {/* Background overlay */}
                <div className="absolute inset-0 bg-gradient-to-br from-purple-800/10 via-transparent to-slate-800/20"></div>

                {/* Decorative blurred circles */}
                <div className="absolute top-4 right-4 w-32 h-32 bg-purple-600/10 rounded-full blur-3xl"></div>
                <div className="absolute bottom-4 left-4 w-24 h-24 bg-slate-600/10 rounded-full blur-2xl"></div>

                {/* Rocket animation elements */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-40 bg-gradient-to-r from-blue-500/5 to-purple-500/5 rounded-full blur-2xl animate-pulse"></div>

                <div className="relative z-10 h-full flex flex-col justify-between">
                  <div className="text-center mb-8">
                    {/* 3D-style rocket icon container */}
                    <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-blue-700 to-purple-800 rounded-2xl flex items-center justify-center transform rotate-12 shadow-2xl border border-blue-500/30 relative">
                      <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent rounded-2xl"></div>
                      <Rocket className="w-12 h-12 text-white relative z-10" />
                      {/* 3D depth effect */}
                      <div className="absolute -bottom-1 -right-1 w-full h-full bg-blue-900/60 rounded-2xl -z-10"></div>
                      {/* Glow effect */}
                      <div className="absolute inset-0 bg-blue-400/20 rounded-2xl blur-lg animate-pulse"></div>
                    </div>

                    <h2 className="text-5xl font-bold text-white mb-3 tracking-tight">Alavancagem</h2>
                    <p className="text-blue-300/90 text-base font-bold">
                      Multiplique seus lucros com gestão profissional
                    </p>
                  </div>

                  <Button className="w-full bg-gradient-to-r from-blue-700 to-purple-700 hover:from-blue-600 hover:to-purple-600 text-white py-5 text-xl font-bold rounded-2xl shadow-xl transition-all duration-300 hover:shadow-2xl hover:scale-105 border border-blue-500/30">
                    Participar Agora
                  </Button>
                </div>
              </div>
            </Link>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-[#0f1b2e] border-t border-gray-700 p-3 z-50">
        <div className="flex items-center justify-between gap-2 px-2">
          <Link href="/area-de-membros" className="flex flex-col items-center justify-center gap-1 min-w-0">
            <div className="w-6 h-6 flex items-center justify-center">
              <GraduationCap className="w-6 h-6 text-gray-300" />
            </div>
            <span className="text-xs text-gray-300 font-medium text-center">{t("nav.training")}</span>
          </Link>

          <Link href="/bots" className="flex flex-col items-center justify-center gap-1 min-w-0">
            <div className="w-6 h-6 flex items-center justify-center">
              <Bot className="w-6 h-6 text-gray-300" />
            </div>
            <span className="text-xs text-gray-300 font-medium text-center">{t("nav.operate")}</span>
          </Link>

          <Link href="/gerenciamento" className="flex flex-col items-center justify-center gap-1 min-w-0">
            <div className="w-6 h-6 flex items-center justify-center">
              <BarChart3 className="w-6 h-6 text-gray-300" />
            </div>
            <span className="text-xs text-gray-300 font-medium text-center">Gerenciamento </span>
          </Link>

          {/* CHANGE: Substituindo ícone FileText por Rocket (foguete representa crescimento rápido/alavancagem) */}
          <Link href="/formulario" className="flex flex-col items-center justify-center gap-1 min-w-0">
            <div className="w-6 h-6 flex items-center justify-center">
              <Rocket className="w-6 h-6 text-gray-300" />
            </div>
            <span className="text-xs text-gray-300 font-medium text-center">Alavancagem </span>
          </Link>

          <Link href="/sinais" className="flex flex-col items-center justify-center gap-1 min-w-0">
            <div className="w-6 h-6 flex items-center justify-center">
              <Bell className="w-6 h-6 text-gray-300" />
            </div>
            <span className="text-xs text-gray-300 font-medium text-center">{t("nav.signals")}</span>
          </Link>
        </div>
      </div>

      {showCouponPopup && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-[100] p-3">
          <div className="bg-[#1a2332] rounded-2xl p-4 sm:p-5 max-w-xs sm:max-w-sm w-full relative shadow-2xl border border-gray-700/50">
            {/* Close button */}
            <button
              onClick={handleClosePopup}
              className="absolute -top-8 right-0 sm:top-3 sm:right-3 text-gray-400 hover:text-white transition-colors z-10"
            >
              <X className="w-6 h-6" />
            </button>

            {/* Title */}
            <h2 className="text-lg sm:text-xl font-bold text-white mb-4">Cupons disponíveis!</h2>

            {/* Coupon Code */}
            <div className="bg-[#0f1b2e] border-2 border-purple-600/50 rounded-xl p-3 mb-4 text-center">
              <span className="text-lg sm:text-2xl font-bold text-white tracking-wider">WELCOME500</span>
            </div>

            {/* Info Grid */}
            <div className="grid grid-cols-2 gap-2 mb-4">
              {/* Bonus Value */}
              <div className="bg-[#0f1b2e] border border-purple-600/30 rounded-lg p-3 text-center">
                <div className="font-bold text-white mb-1 text-base sm:text-lg">500%</div>
                <div className="text-xs sm:text-sm text-gray-400">Valor do bônus</div>
              </div>

              {/* Minimum Deposit */}
              <div className="bg-[#0f1b2e] border border-purple-600/30 rounded-lg p-3 text-center">
                <div className="font-bold text-white mb-1 text-base sm:text-lg">R$ 100,00</div>
                <div className="text-xs sm:text-sm text-gray-400">Depósito mínimo</div>
              </div>
            </div>

            {/* Redeem Button */}
            <a
              href="https://zyrooption.com/traderoom?deposit=1&promo=WELCOME500"
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white py-3 sm:py-4 text-base sm:text-lg font-bold rounded-xl text-center transition-all duration-300 hover:scale-105 shadow-lg mb-4"
            >
              Resgatar cupom
            </a>

            {/* Don't show again checkbox */}
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={dontShowAgain}
                onChange={(e) => setDontShowAgain(e.target.checked)}
                className="w-4 h-4 rounded border-gray-600 bg-[#0f1b2e] text-purple-600 focus:ring-purple-600 focus:ring-offset-0 cursor-pointer"
              />
              <span className="text-xs sm:text-sm text-gray-400">Não mostrar novamente</span>
            </label>
          </div>
        </div>
      )}

      {showVipModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
          <div className="bg-[#1a2332] rounded-2xl p-8 max-w-md w-full relative shadow-2xl border border-gray-700/50">
            <button
              onClick={() => setShowVipModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex justify-center mb-6">
              <div className="w-16 h-16 bg-purple-600/20 rounded-full flex items-center justify-center">
                <Lock className="w-8 h-8 text-purple-400" />
              </div>
            </div>

            <h2 className="text-2xl font-bold text-white mb-4 text-center">Acesso VIP necessário</h2>

            <p className="text-gray-300 text-center mb-6 leading-relaxed">
              Para participar das lives diárias, você precisa se tornar VIP. Mantenha um saldo mínimo de{" "}
              <span className="font-bold text-purple-400">R$ 1.000</span> na corretora e o acesso será liberado
              automaticamente.
            </p>

            {vipStatus && (
              <div className="bg-[#0f1b2e] border border-gray-700 rounded-lg p-4 mb-6">
                <div className="flex justify-between items-center">
                  <span className="text-gray-400 text-sm">Seu saldo atual:</span>
                  <span className="text-white font-bold">
                    R$ {vipStatus.balance.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between items-center mt-2">
                  <span className="text-gray-400 text-sm">Necessário para VIP:</span>
                  <span className="text-purple-400 font-bold">R$ 1.000,00</span>
                </div>
              </div>
            )}

            <div className="flex gap-3">
              <Button
                onClick={() => window.open("https://zyrooption.com/register", "_blank")}
                className="flex-1 bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white"
              >
                Fazer o depósito
              </Button>
              <Button
                onClick={() => setShowVipModal(false)}
                variant="outline"
                className="border-gray-600 text-gray-400 hover:bg-gray-800"
              >
                Fechar
              </Button>
            </div>
          </div>
        </div>
      )}

      {showWaitingModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
          <div className="bg-[#1a2332] rounded-2xl p-8 max-w-md w-full relative shadow-2xl border border-gray-700/50">
            <button
              onClick={() => setShowWaitingModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex justify-center mb-6">
              <div className="w-16 h-16 bg-purple-600/20 rounded-full flex items-center justify-center">
                <Clock className="w-8 h-8 text-purple-400 animate-pulse" />
              </div>
            </div>

            <h2 className="text-2xl font-bold text-white mb-4 text-center">Aguardando Live iniciar</h2>

            <p className="text-gray-300 text-center mb-6 leading-relaxed">
              A live começa às <span className="font-bold text-purple-400">10h15</span> (horário de Brasília). Fique
              nesta tela — atualizamos automaticamente quando o link for publicado.
            </p>

            {/* Countdown */}
            <div className="bg-[#0f1b2e] border border-purple-600/30 rounded-lg p-6 mb-6 text-center">
              <div className="text-sm text-gray-400 mb-2">Tempo até a próxima live:</div>
              <div className="text-3xl font-bold text-purple-400">{waitingCountdown}</div>
            </div>

            {/* Auto-checking indicator */}
            <div className="flex items-center justify-center gap-2 mb-6">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span className="text-sm text-gray-400">Verificando link automaticamente...</span>
            </div>

            {liveState.url && (
              <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4 mb-4 text-center">
                <p className="text-green-400 font-bold mb-3">O link já está disponível!</p>
                <Button
                  onClick={() => {
                    window.open(liveState.url!, "_blank")
                    setShowWaitingModal(false)
                  }}
                  className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white"
                >
                  Entrar agora
                </Button>
              </div>
            )}

            <Button
              onClick={() => setShowWaitingModal(false)}
              variant="outline"
              className="w-full border-gray-600 text-gray-400 hover:bg-gray-800"
            >
              Fechar
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
