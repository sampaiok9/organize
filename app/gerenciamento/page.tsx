"use client"

import { useState, useEffect } from "react"
import {
  BarChart3,
  TrendingUp,
  Target,
  Calendar,
  Home,
  Bot,
  GraduationCap,
  Bell,
  ShoppingBag,
  ArrowLeft,
  Edit3,
  X,
} from "lucide-react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import { DailyResultsGrid } from "@/components/daily-results-grid"
import { RiskCalculator } from "@/components/risk-calculator"

type PeriodFilter = "day" | "week" | "month"

interface BotOperation {
  id: string
  timestamp: string
  symbol: string
  type: "buy" | "sell"
  amount: number
  price: number
  profit: number
  status: "completed" | "pending" | "failed"
}

export default function GerenciamentoAutomatico() {
  const [selectedPeriod, setSelectedPeriod] = useState<PeriodFilter>("day")
  const [goalValue, setGoalValue] = useState(5000)
  const [tempGoalValue, setTempGoalValue] = useState(5000)
  const [showGoalModal, setShowGoalModal] = useState(false)
  const [botOperations, setBotOperations] = useState<BotOperation[]>([])
  const [loading, setLoading] = useState(true)

  const handleSaveGoal = () => {
    setGoalValue(tempGoalValue)
    setShowGoalModal(false)
    // Here you could also save to localStorage or API
    localStorage.setItem("dailyGoal", tempGoalValue.toString())
  }

  const handleOpenGoalModal = () => {
    setTempGoalValue(goalValue)
    setShowGoalModal(true)
  }

  useEffect(() => {
    const fetchBotOperations = async () => {
      try {
        setLoading(true)
        console.log("[v0] Fetching real trades from Rivox API...")

        const token = localStorage.getItem("mybroker_token") || localStorage.getItem("brokerApiToken")
        const userId = localStorage.getItem("mybroker_user_id")

        if (!token) {
          console.log("[v0] No API token found in localStorage")
          setBotOperations([])
          return
        }

        const headers: Record<string, string> = {
          "api-token": token,
          "x-timestamp": Date.now().toString(),
        }

        if (userId) {
          headers["x-user-id"] = userId
        }

        const response = await fetch("/api/trades?page=1&pageSize=100", {
          headers,
        })

        if (response.ok) {
          const tradesData = await response.json()
          console.log(`[v0] Successfully loaded ${tradesData.data?.length || 0} real trades`)

          const operations: BotOperation[] = (tradesData.data || []).map((trade: any) => {
            // API returns: result: "win" | "loss" | "pending", stake: number, profit: number
            const result = trade.result?.toLowerCase()
            const isWin = result === "win"
            const isLoss = result === "loss"
            const isCompleted = isWin || isLoss

            // Use stake (bet amount) and profit from API
            const betAmount = Number.parseFloat(trade.stake || "0")
            const tradeProfit = Number.parseFloat(trade.profit || "0")

            console.log(
              `[v0] Trade ${trade.id}: result=${trade.result}, stake=${betAmount}, profit=${tradeProfit}, created=${trade.created_at}`,
            )

            return {
              id: trade.id,
              timestamp: trade.closed_at || trade.created_at || new Date().toISOString(),
              symbol: trade.symbol || "UNKNOWN",
              type: trade.direction === "up" ? "buy" : "sell",
              amount: betAmount,
              price: Number.parseFloat(trade.entry_price || "0"),
              profit: tradeProfit,
              status: isCompleted ? "completed" : "pending",
            }
          })

          console.log(
            `[v0] Mapped ${operations.length} operations, ${operations.filter((op) => op.status === "completed").length} completed`,
          )
          setBotOperations(operations)
        } else {
          console.log("[v0] Trades API returned error, no real data available")
          setBotOperations([])
        }
      } catch (error) {
        console.log("[v0] Error fetching trades:", error)
        setBotOperations([])
      } finally {
        setLoading(false)
      }
    }

    fetchBotOperations()
  }, [])

  const calculateProfitData = () => {
    const now = new Date()
    const completedOperations = botOperations.filter((op) => op.status === "completed")

    console.log("[v0] Calculating profit data for period:", selectedPeriod)
    console.log("[v0] Total completed operations:", completedOperations.length)

    if (completedOperations.length === 0) {
      console.log("[v0] No completed operations found, showing zero values")
    }

    const getOperationsForPeriod = (period: PeriodFilter) => {
      const startDate = new Date()

      switch (period) {
        case "day":
          startDate.setHours(0, 0, 0, 0)
          break
        case "week":
          startDate.setDate(startDate.getDate() - startDate.getDay())
          startDate.setHours(0, 0, 0, 0)
          break
        case "month":
          startDate.setDate(1)
          startDate.setHours(0, 0, 0, 0)
          break
      }

      const filteredOps = completedOperations.filter((op) => new Date(op.timestamp) >= startDate)
      console.log(`[v0] Operations for ${period} (since ${startDate.toISOString()}):`, filteredOps.length)

      return filteredOps
    }

    const getPreviousPeriodOperations = (period: PeriodFilter) => {
      const startDate = new Date()
      const endDate = new Date()

      switch (period) {
        case "day":
          startDate.setDate(startDate.getDate() - 1)
          startDate.setHours(0, 0, 0, 0)
          endDate.setDate(endDate.getDate() - 1)
          endDate.setHours(23, 59, 59, 999)
          break
        case "week":
          startDate.setDate(startDate.getDate() - startDate.getDay() - 7)
          startDate.setHours(0, 0, 0, 0)
          endDate.setDate(endDate.getDate() - endDate.getDay() - 1)
          endDate.setHours(23, 59, 59, 999)
          break
        case "month":
          startDate.setMonth(startDate.getMonth() - 1)
          startDate.setDate(1)
          startDate.setHours(0, 0, 0, 0)
          endDate.setMonth(endDate.getMonth() - 1)
          endDate.setDate(0) // Last day of previous month
          endDate.setHours(23, 59, 59, 999)
          break
      }

      const filteredOps = completedOperations.filter((op) => {
        const opDate = new Date(op.timestamp)
        return opDate >= startDate && opDate <= endDate
      })

      console.log(
        `[v0] Previous ${period} operations (${startDate.toISOString()} to ${endDate.toISOString()}):`,
        filteredOps.length,
      )

      return filteredOps
    }

    const currentOperations = getOperationsForPeriod(selectedPeriod)
    const previousOperations = getPreviousPeriodOperations(selectedPeriod)

    const currentProfit = currentOperations.reduce((sum, op) => sum + op.profit, 0)
    const previousProfit = previousOperations.reduce((sum, op) => sum + op.profit, 0)

    const change = previousProfit !== 0 ? ((currentProfit - previousProfit) / Math.abs(previousProfit)) * 100 : 0

    console.log(`[v0] Current ${selectedPeriod} profit: R$ ${currentProfit.toFixed(2)}`)
    console.log(`[v0] Previous ${selectedPeriod} profit: R$ ${previousProfit.toFixed(2)}`)
    console.log(`[v0] Change: ${change.toFixed(2)}%`)

    // Generate chart data based on period
    const generateChartData = () => {
      switch (selectedPeriod) {
        case "day":
          const hourlyData = []
          for (let hour = 0; hour < 24; hour += 4) {
            const hourStart = new Date()
            hourStart.setHours(hour, 0, 0, 0)
            const hourEnd = new Date()
            hourEnd.setHours(hour + 4, 0, 0, 0)

            const hourOperations = currentOperations.filter((op) => {
              const opDate = new Date(op.timestamp)
              return opDate >= hourStart && opDate < hourEnd
            })

            const hourProfit = hourOperations.reduce((sum, op) => sum + op.profit, 0)
            hourlyData.push({
              time: `${hour.toString().padStart(2, "0")}:00`,
              value: Math.max(0, hourProfit),
            })
          }
          return hourlyData

        case "week":
          const dailyData = []
          const days = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"]
          for (let day = 0; day < 7; day++) {
            const dayStart = new Date()
            dayStart.setDate(dayStart.getDate() - dayStart.getDay() + day)
            dayStart.setHours(0, 0, 0, 0)
            const dayEnd = new Date(dayStart)
            dayEnd.setHours(23, 59, 59, 999)

            const dayOperations = currentOperations.filter((op) => {
              const opDate = new Date(op.timestamp)
              return opDate >= dayStart && opDate <= dayEnd
            })

            const dayProfit = dayOperations.reduce((sum, op) => sum + op.profit, 0)
            dailyData.push({
              time: days[day],
              value: Math.max(0, dayProfit),
            })
          }
          return dailyData

        case "month":
          const weeklyData = []
          const monthStart = new Date()
          monthStart.setDate(1)
          monthStart.setHours(0, 0, 0, 0)

          for (let week = 0; week < 4; week++) {
            const weekStart = new Date(monthStart)
            weekStart.setDate(1 + week * 7)
            const weekEnd = new Date(weekStart)
            weekEnd.setDate(weekStart.getDate() + 6)
            weekEnd.setHours(23, 59, 59, 999)

            const weekOperations = currentOperations.filter((op) => {
              const opDate = new Date(op.timestamp)
              return opDate >= weekStart && opDate <= weekEnd
            })

            const weekProfit = weekOperations.reduce((sum, op) => sum + op.profit, 0)
            weeklyData.push({
              time: `Sem ${week + 1}`,
              value: Math.max(0, weekProfit),
            })
          }
          return weeklyData

        default:
          return []
      }
    }

    return {
      current: currentProfit,
      previous: previousProfit,
      change: change,
      chartData: generateChartData(),
    }
  }

  const currentData = calculateProfitData()
  const goalProgress = (currentData.current / goalValue) * 100

  const periodLabels = {
    day: "Hoje",
    week: "Esta Semana",
    month: "Este Mês",
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a1628] text-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto mb-4"></div>
          <p className="text-gray-400">Carregando dados das operações...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0a1628] text-white flex">
      {/* Left Sidebar */}
      <div className="w-16 bg-[#0f1b2e] p-4 hidden lg:flex flex-col items-center space-y-6 border-r border-gray-700">
        <nav className="flex flex-col space-y-4">
          <Link
            href="/"
            className="group relative p-3 rounded-xl text-gray-400 hover:text-white hover:bg-[#1a2332] transition-all duration-200 hover:scale-105"
          >
            <Home className="w-6 h-6" />
            <div className="absolute left-full ml-3 top-1/2 -translate-y-1/2 bg-gray-900 text-white px-3 py-2 rounded-lg text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50 shadow-xl border border-gray-700">
              Dashboard
              <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-gray-900"></div>
            </div>
          </Link>

          <Link
            href="/bots"
            className="group relative p-3 rounded-xl text-gray-400 hover:text-white hover:bg-[#1a2332] transition-all duration-200 hover:scale-105"
          >
            <Bot className="w-6 h-6" />
            <div className="absolute left-full ml-3 top-1/2 -translate-y-1/2 bg-gray-900 text-white px-3 py-2 rounded-lg text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50 shadow-xl border border-gray-700">
              Operar
              <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-gray-900"></div>
            </div>
          </Link>

          <Link
            href="/area-de-membros"
            className="group relative p-3 rounded-xl text-gray-400 hover:text-white hover:bg-[#1a2332] transition-all duration-200 hover:scale-105"
          >
            <GraduationCap className="w-6 h-6" />
            <div className="absolute left-full ml-3 top-1/2 -translate-y-1/2 bg-gray-900 text-white px-3 py-2 rounded-lg text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50 shadow-xl border border-gray-700">
              Treinamento
              <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-gray-900"></div>
            </div>
          </Link>

          <Link
            href="/sinais"
            className="group relative p-3 rounded-xl text-gray-400 hover:text-white hover:bg-[#1a2332] transition-all duration-200 hover:scale-105"
          >
            <Bell className="w-6 h-6" />
            <div className="absolute left-full ml-3 top-1/2 -translate-y-1/2 bg-gray-900 text-white px-3 py-2 rounded-lg text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50 shadow-xl border border-gray-700">
              Sinais
              <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-gray-900"></div>
            </div>
          </Link>

          <Link
            href="/marketplace"
            className="group relative p-3 rounded-xl text-gray-400 hover:text-white hover:bg-[#1a2332] transition-all duration-200 hover:scale-105"
          >
            <ShoppingBag className="w-6 h-6" />
            <div className="absolute left-full ml-3 top-1/2 -translate-y-1/2 bg-gray-900 text-white px-3 py-2 rounded-lg text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50 shadow-xl border border-gray-700">
              Marketplace
              <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-gray-900"></div>
            </div>
          </Link>

          <Link
            href="/gerenciamento"
            className="group relative p-3 rounded-xl bg-gradient-to-br from-slate-800 via-purple-900/80 to-slate-900 text-white shadow-lg hover:from-slate-700 hover:via-purple-800/80 hover:to-slate-800 transition-all duration-200 hover:scale-105"
          >
            <BarChart3 className="w-6 h-6" />
            <div className="absolute left-full ml-3 top-1/2 -translate-y-1/2 bg-gray-900 text-white px-3 py-2 rounded-lg text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50 shadow-xl border border-gray-700">
              Gerenciamento
              <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-gray-900"></div>
            </div>
          </Link>

          <Link
            href="/alavancagem"
            className="group relative p-3 rounded-xl text-gray-400 hover:text-white hover:bg-[#1a2332] transition-all duration-200 hover:scale-105"
          >
            <TrendingUp className="w-6 h-6" />
            <div className="absolute left-full ml-3 top-1/2 -translate-y-1/2 bg-gray-900 text-white px-3 py-2 rounded-lg text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50 shadow-xl border border-gray-700">
              Alavancagem
              <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-gray-900"></div>
            </div>
          </Link>
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-700">
          <div className="flex items-center gap-4">
            <Link href="/" className="lg:hidden">
              <ArrowLeft className="w-6 h-6 text-gray-400 hover:text-white" />
            </Link>
            <img
              src="/logo-apollo.png"
              alt="Apollo"
              className="h-12 w-auto object-contain"
              style={{ imageRendering: "crisp-edges" }}
            />
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 p-6">
          {/* Page Title */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold mb-2 text-balance">Gerenciamento de Risco</h1>
            <p className="text-gray-400 text-lg">Sistema controle total dos seus lucros</p>
          </div>

          {/* Period Filter */}
          <div className="mb-8">
            <div className="flex gap-2 bg-[#1a2332] p-2 rounded-xl w-fit">
              {(["day", "week", "month"] as PeriodFilter[]).map((period) => (
                <button
                  key={period}
                  onClick={() => setSelectedPeriod(period)}
                  className={`px-6 py-3 rounded-lg font-medium transition-all duration-200 ${
                    selectedPeriod === period
                      ? "bg-gradient-to-r from-purple-600 to-purple-700 text-white shadow-lg"
                      : "text-gray-400 hover:text-white hover:bg-[#2a3441]"
                  }`}
                >
                  {period === "day" ? "Dia" : period === "week" ? "Semana" : "Mês"}
                </button>
              ))}
            </div>
          </div>

          {/* Profit Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {/* Current Period Profit */}
            <Card className="bg-[#1a2332] border-gray-700 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-gray-300 text-sm font-medium">Lucro {periodLabels[selectedPeriod]}</h3>
                <div className="w-8 h-8 bg-green-500/20 rounded-full flex items-center justify-center">
                  <TrendingUp className="w-4 h-4 text-green-400" />
                </div>
              </div>
              <div className="text-3xl font-bold text-green-400 mb-2">
                R$ {currentData.current.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  <span className="text-xs text-green-400 font-medium">
                    {currentData.change >= 0 ? "+" : ""}
                    {currentData.change.toFixed(1)}% vs período anterior
                  </span>
                </div>
              </div>
            </Card>

            {/* Previous Period Comparison */}
            <Card className="bg-[#1a2332] border-gray-700 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-gray-300 text-sm font-medium">Período Anterior</h3>
                <div className="w-8 h-8 bg-blue-500/20 rounded-full flex items-center justify-center">
                  <Calendar className="w-4 h-4 text-blue-400" />
                </div>
              </div>
              <div className="text-3xl font-bold text-white mb-2">
                R${" "}
                {currentData.previous.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
              <div className="text-xs text-gray-400">
                Diferença: +R${" "}
                {(currentData.current - currentData.previous).toLocaleString("pt-BR", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </div>
            </Card>

            {/* Goal Progress */}
            <Card className="bg-[#1a2332] border-gray-700 p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-purple-400 text-xs font-medium mb-1">Defina sua meta diária</p>
                  <h3 className="text-gray-300 text-sm font-medium">Meta {periodLabels[selectedPeriod]}</h3>
                </div>
                <div className="w-8 h-8 bg-purple-500/20 rounded-full flex items-center justify-center">
                  <Target className="w-4 h-4 text-purple-400" />
                </div>
              </div>
              <div className="flex items-center gap-3 mb-3">
                <div className="text-2xl font-bold text-purple-400">
                  R$ {goalValue.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
                <button
                  onClick={handleOpenGoalModal}
                  className="p-2 rounded-lg bg-purple-500/20 hover:bg-purple-500/30 transition-colors duration-200 group"
                >
                  <Edit3 className="w-4 h-4 text-purple-400 group-hover:text-purple-300" />
                </button>
              </div>
              <div className="mb-1">
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-400">Progresso</span>
                  <span className="text-purple-400 font-medium">{goalProgress.toFixed(1)}%</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <div
                    className="bg-gradient-to-r from-purple-600 to-purple-400 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(goalProgress, 100)}%` }}
                  ></div>
                </div>
              </div>
            </Card>

            {/* Profit Sharing Card - moved to last position */}
            <Card className="bg-[#1a2332] border-gray-700 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-gray-300 text-sm font-medium">Participação de Lucro (10%)</h3>
                <div className="w-8 h-8 bg-orange-500/20 rounded-full flex items-center justify-center">
                  <TrendingUp className="w-4 h-4 text-orange-400" />
                </div>
              </div>
              <div className="text-3xl font-bold text-orange-400 mb-2">
                R${" "}
                {(Math.max(0, currentData.current) * 0.1).toLocaleString("pt-BR", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </div>
              <div className="text-xs text-gray-400">10% do lucro {periodLabels[selectedPeriod].toLowerCase()}</div>
            </Card>
          </div>

          {/* Risk Calculator Section */}
          <div className="mt-16 mb-12">
            <RiskCalculator />
          </div>

          {/* Daily Results Grid */}
          <Card className="bg-[#1a2332] border-gray-700 p-6">
            <DailyResultsGrid 
              trades={botOperations.map(op => ({
                created_at: op.timestamp,
                profit: op.profit,
                result: op.profit > 0 ? 'win' : op.profit < 0 ? 'loss' : 'pending'
              }))}
            />
          </Card>
        </div>
      </div>

      {showGoalModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-[#1a2332] rounded-2xl p-6 w-full max-w-md border border-gray-700">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-white">Definir Meta Diária</h3>
              <button
                onClick={() => setShowGoalModal(false)}
                className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-700 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-300 mb-3">Digite sua meta em R$</label>
              <input
                type="number"
                value={tempGoalValue}
                onChange={(e) => setTempGoalValue(Number(e.target.value))}
                className="w-full px-4 py-3 bg-[#0f1b2e] border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="Ex: 5000"
                min="0"
                step="100"
              />
            </div>

            <div className="flex gap-3">
              <Button
                onClick={() => setShowGoalModal(false)}
                variant="outline"
                className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-700 hover:text-white"
              >
                Cancelar
              </Button>
              <Button
                onClick={handleSaveGoal}
                className="flex-1 bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white"
              >
                Salvar Meta
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Navigation */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-[#0f1b2e] border-t border-gray-700 p-3 z-[60]">
        <div className="flex items-center justify-between gap-2 px-2">
          <Link href="/area-de-membros" className="flex flex-col items-center justify-center gap-1 min-w-0">
            <div className="w-6 h-6 flex items-center justify-center">
              <GraduationCap className="w-6 h-6 text-gray-300" />
            </div>
            <span className="text-xs text-gray-300 font-medium text-center">Treinamento</span>
          </Link>

          <Link href="/bots" className="flex flex-col items-center justify-center gap-1 min-w-0">
            <div className="w-6 h-6 flex items-center justify-center">
              <Bot className="w-6 h-6 text-gray-300" />
            </div>
            <span className="text-xs text-gray-300 font-medium text-center">Operar</span>
          </Link>

          <Link href="/gerenciamento-automatico" className="flex flex-col items-center justify-center gap-1 min-w-0">
            <div className="w-6 h-6 flex items-center justify-center bg-gradient-to-br from-purple-600 to-purple-700 rounded-lg p-1">
              <BarChart3 className="w-4 h-4 text-white" />
            </div>
            <span className="text-xs text-purple-400 font-medium text-center">Gerenciamento</span>
          </Link>

          <Link href="/marketplace" className="flex flex-col items-center justify-center gap-1 min-w-0">
            <div className="w-6 h-6 flex items-center justify-center">
              <ShoppingBag className="w-6 h-6 text-gray-300" />
            </div>
            <span className="text-xs text-gray-300 font-medium text-center">Marketplace</span>
          </Link>

          <Link href="/sinais" className="flex flex-col items-center justify-center gap-1 min-w-0">
            <div className="w-6 h-6 flex items-center justify-center">
              <Bell className="w-6 h-6 text-gray-300" />
            </div>
            <span className="text-xs text-gray-300 font-medium text-center">Sinais</span>
          </Link>
        </div>
      </div>
    </div>
  )
}
