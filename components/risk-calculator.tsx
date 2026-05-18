"use client"

import { useState, memo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Target } from "lucide-react"

export const RiskCalculator = memo(function RiskCalculator() {
  const [bankValue, setBankValue] = useState<string>("")
  const [results, setResults] = useState<{
    entry: number
    stopLoss: number
    takeProfit: number
  } | null>(null)

  const handleCalculate = () => {
    const value = parseFloat(bankValue)

    if (isNaN(value) || value <= 0) {
      alert("Por favor, insira um valor válido para a banca")
      return
    }

    const entry = value * 0.01 // 1%
    const stopLoss = value * 0.1 // 10%
    const takeProfit = value * 0.1 // 10%

    setResults({
      entry: Math.round(entry * 100) / 100,
      stopLoss: Math.round(stopLoss * 100) / 100,
      takeProfit: Math.round(takeProfit * 100) / 100,
    })
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleCalculate()
    }
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value)
  }

  return (
    <Card className="bg-[#1a2332] border-gray-700 hover:border-purple-500/50 transition-all duration-300 shadow-lg">
      <CardHeader className="border-b border-gray-700 pb-6 pt-8">
        <CardTitle className="flex items-center gap-2 text-lg font-semibold text-white">
          <Target className="w-5 h-5 text-purple-400" />
          Calculadora de Gerenciamento
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-8 space-y-6">
        {/* Input Section */}
        <div className="space-y-3">
          <label className="block text-sm font-medium text-gray-300">Valor da Banca (R$)</label>
          <div className="flex gap-2">
            <Input
              type="number"
              placeholder="Ex: 1000"
              value={bankValue}
              onChange={(e) => setBankValue(e.target.value)}
              onKeyPress={handleKeyPress}
              className="bg-[#0f1b2e] border-gray-600 text-white placeholder:text-gray-500 focus:border-purple-500 focus:ring-purple-500"
            />
            <Button
              onClick={handleCalculate}
              className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold px-8"
            >
              Calcular
            </Button>
          </div>
        </div>

        {/* Results Section */}
        {results && (
          <div className="space-y-4 pt-4 border-t border-gray-700">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Entry Value */}
              <div className="bg-gradient-to-br from-green-500/10 to-green-500/5 border border-green-500/30 rounded-lg p-4">
                <p className="text-sm text-gray-400 mb-2">Valor da Entrada</p>
                <p className="text-2xl font-bold text-green-400">{formatCurrency(results.entry)}</p>
                <p className="text-xs text-gray-500 mt-1">1% da banca</p>
              </div>

              {/* Stop Loss */}
              <div className="bg-gradient-to-br from-red-500/10 to-red-500/5 border border-red-500/30 rounded-lg p-4">
                <p className="text-sm text-gray-400 mb-2">Stop Loss</p>
                <p className="text-2xl font-bold text-red-400">{formatCurrency(results.stopLoss)}</p>
                <p className="text-xs text-gray-500 mt-1">10% da banca</p>
              </div>

              {/* Meta de Ganho */}
              <div className="bg-gradient-to-br from-blue-500/10 to-blue-500/5 border border-blue-500/30 rounded-lg p-4">
                <p className="text-sm text-gray-400 mb-2">Meta de Ganho</p>
                <p className="text-2xl font-bold text-blue-400">{formatCurrency(results.takeProfit)}</p>
                <p className="text-xs text-gray-500 mt-1">10% da banca</p>
              </div>
            </div>

            {/* Info Box */}
            <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4 mt-4">
              <p className="text-sm text-blue-300">
                <span className="font-semibold">Dica:</span> Mantenha estes valores como referência para suas operações no robô. Sempre respeite seu stop loss para proteger seu capital.
              </p>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!results && (
          <div className="text-center py-8 text-gray-500">
            <p className="text-sm">Insira o valor da sua banca para calcular o gerenciamento de risco</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
})
