"use client"

import { useMemo, useState } from "react"
import { Card } from "@/components/ui/card"

interface DailyResult {
  day: number
  profit: number
  operationsCount: number
  isSelected?: boolean
}

interface DailyResultsGridProps {
  trades: Array<{
    created_at: string
    profit: number
    result: "win" | "loss" | "pending"
  }>
  currentMonth?: number
  currentYear?: number
}

export function DailyResultsGrid({ trades, currentMonth, currentYear }: DailyResultsGridProps) {
  const [selectedDay, setSelectedDay] = useState<number | null>(null)

  const dailyResults = useMemo(() => {
    const now = new Date()
    const month = currentMonth ?? now.getMonth() + 1
    const year = currentYear ?? now.getFullYear()

    // Get number of days in current month
    const daysInMonth = new Date(year, month, 0).getDate()

    // Initialize all days with 0 profit and 0 operations
    const results: Record<number, DailyResult> = {}
    for (let day = 1; day <= daysInMonth; day++) {
      results[day] = {
        day,
        profit: 0,
        operationsCount: 0,
      }
    }

    // Process trades
    trades.forEach((trade) => {
      const tradeDate = new Date(trade.created_at)
      const tradeMonth = tradeDate.getMonth() + 1
      const tradeYear = tradeDate.getFullYear()
      const tradeDay = tradeDate.getDate()

      // Only count trades from current month/year
      if (tradeMonth === month && tradeYear === year && results[tradeDay]) {
        results[tradeDay].profit += trade.profit || 0
        results[tradeDay].operationsCount += 1
      }
    })

    return Object.values(results).sort((a, b) => a.day - b.day)
  }, [trades, currentMonth, currentYear])

  const getStatusColor = (profit: number) => {
    if (profit > 0) return "bg-green-500/20 border-green-500/50"
    if (profit < 0) return "bg-red-500/20 border-red-500/50"
    return "bg-slate-500/20 border-slate-500/50"
  }

  const getTextColor = (profit: number) => {
    if (profit > 0) return "text-green-400"
    if (profit < 0) return "text-red-400"
    return "text-slate-300"
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
      minimumFractionDigits: 2,
    }).format(value)
  }

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-semibold text-white mb-4">Resultados Diários do Mês</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-2 sm:gap-3">
          {dailyResults.map((dayResult) => (
            <button
              key={dayResult.day}
              onClick={() => setSelectedDay(selectedDay === dayResult.day ? null : dayResult.day)}
              className={`
                relative p-3 sm:p-4 rounded-lg border-2 transition-all cursor-pointer
                ${getStatusColor(dayResult.profit)}
                ${selectedDay === dayResult.day ? "border-blue-500 ring-2 ring-blue-400/50" : "border-opacity-30 hover:border-opacity-100"}
                hover:scale-105 transform duration-200
              `}
            >
              <div className="space-y-1">
                <div className="text-sm sm:text-base font-bold text-white">Dia {dayResult.day}</div>
                <div className={`text-xs sm:text-sm font-semibold ${getTextColor(dayResult.profit)}`}>
                  {formatCurrency(dayResult.profit)}
                </div>
                <div className="text-xs text-slate-400">{dayResult.operationsCount} op.</div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Summary Stats */}
      <div className="mt-8 mb-20">
        <Card className="bg-slate-900/50 border-slate-800 p-4 sm:p-6 min-h-[120px] flex flex-col justify-center w-full">
          <div className="text-xs sm:text-sm text-slate-400 mb-3 whitespace-nowrap overflow-hidden text-ellipsis">Total Lucro</div>
          <div className={`text-lg sm:text-2xl font-bold ${getTextColor(dailyResults.reduce((sum, d) => sum + d.profit, 0))}`}>
            {formatCurrency(dailyResults.reduce((sum, d) => sum + d.profit, 0))}
          </div>
        </Card>
      </div>
    </div>
  )
}
