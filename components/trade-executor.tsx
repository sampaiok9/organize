"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowUp, ArrowDown, TrendingUp, Loader2, AlertCircle, CheckCircle2, ExternalLink } from "lucide-react"
import { getRivoxBrokerClient } from "@/lib/brokerClient"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Input } from "@/components/ui/input"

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

interface TradeExecutorProps {
  currentSignal: Signal | null
  userBalance?: number
  autoExecuteEnabled?: boolean
  triggerAutoExecute?: boolean
  onAutoExecuteChange?: (enabled: boolean) => void
  onAutoExecuteTriggered?: () => void
  onTradeExecuted?: (trade: {
    id: string
    symbol: string
    amount: number
    direction: string
    result?: string
    profit?: number
  }) => void
}

export function TradeExecutor({ currentSignal, userBalance = 0, autoExecuteEnabled = false, triggerAutoExecute = false, onAutoExecuteChange, onAutoExecuteTriggered, onTradeExecuted }: TradeExecutorProps) {
  const [isExecuting, setIsExecuting] = useState(false)
  const [executionStatus, setExecutionStatus] = useState<"idle" | "success" | "error">("idle")
  const [errorMessage, setErrorMessage] = useState("")
  const [tradeAmount, setTradeAmount] = useState(50)
  const [customAmount, setCustomAmount] = useState("50")
  const [previousSignalId, setPreviousSignalId] = useState<string | null>(null)

  // Reset execution status when a new signal arrives
  useEffect(() => {
    if (currentSignal && currentSignal.id !== previousSignalId) {
      setExecutionStatus("idle")
      setErrorMessage("")
      setPreviousSignalId(currentSignal.id)
    }
  }, [currentSignal, previousSignalId])

  // Auto-execute trade when triggered
  useEffect(() => {
    if (triggerAutoExecute && autoExecuteEnabled && currentSignal && !isExecuting && executionStatus !== "success") {
      handleExecuteTrade()
      onAutoExecuteTriggered?.()
    }
  }, [triggerAutoExecute])

  const handleCustomAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setCustomAmount(value)
    const numValue = Number.parseFloat(value)
    if (!isNaN(numValue) && numValue > 0) {
      setTradeAmount(numValue)
    }
  }

  const handleExecuteTrade = async () => {
    if (!currentSignal || isExecuting) return

    setIsExecuting(true)
    setExecutionStatus("idle")
    setErrorMessage("")

    const symbolMap: Record<string, string> = {
      "BTC/USD": "BTCUSD",
      "ETH/USD": "ETHUSD",
      "XRP/USD": "XRPUSD",
      "BTC/USD (OTC)": "BTCUSD-OTC",
      "BTCUSD-OTC": "BTCUSD-OTC",
      "ETHUSD-OTC": "ETHUSD-OTC",
      "XRPUSD-OTC": "XRPUSD-OTC",
      "Cardano (OTC)": "CARDANO-OTC",
      "CARDANO-OTC": "CARDANO-OTC",
      "Tron (OTC)": "TRON-OTC",
      "TRON-OTC": "TRON-OTC",
      "Bitcoin (OTC Legacy)": "BTCUSD-OTC",
      "Ethereum (OTC Legacy)": "ETHUSD-OTC",
      "XRP (OTC Legacy)": "XRPUSD-OTC",
    }

    try {
      const apiToken = typeof window !== "undefined" ? localStorage.getItem("mybroker_token") : null
      if (!apiToken) {
        throw new Error("Não conectado à corretora. Faça login novamente.")
      }

      const symbol = symbolMap[currentSignal.asset] || currentSignal.asset
      const direction = currentSignal.action === "COMPRA" ? "up" : "down"

      console.log("[v0] Executing trade via /api/trades/open:", { symbol, direction, amount: tradeAmount })

      const response = await fetch("/api/trades/open", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "api-token": apiToken,
        },
        body: JSON.stringify({
          symbol,
          direction,
          amount: tradeAmount,
          closeType: "1:00",
          isDemo: false,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: "Erro desconhecido" }))
        throw new Error(errorData.error || `HTTP ${response.status}`)
      }

      const data = await response.json()
      const tradeId = data.id || Date.now().toString()

      setExecutionStatus("success")

      if (onTradeExecuted) {
        onTradeExecuted({
          id: tradeId,
          symbol: symbol,
          amount: tradeAmount,
          direction: currentSignal.action,
          result: "pending",
          profit: 0,
        })
      }

      // Keep success message visible - don't auto-hide it
      // The user will see it until they navigate away or close the component
    } catch (error) {
      setExecutionStatus("error")
      
      // Extract error message from API response if available
      let errorMsg = "Erro ao executar operação"
      
      if (error instanceof Error) {
        const message = error.message
        
        // Check for specific error codes/messages
        if (message.includes("500") || message.includes("SERVER_ERROR")) {
          errorMsg = "O servidor da corretora está temporariamente indisponível. Tente novamente em alguns instantes."
        } else if (message.includes("503")) {
          errorMsg = "Serviço temporariamente indisponível. Aguarde alguns segundos e tente novamente."
        } else if (message.includes("401") || message.includes("403")) {
          errorMsg = "Sua sessão expirou. Faça login novamente."
        } else if (message.includes("Insufficient balance") || message.includes("saldo insuficiente")) {
          errorMsg = "Saldo insuficiente para executar esta operação."
        } else {
          errorMsg = message || "Erro ao executar operação"
        }
      }
      
      setErrorMessage(errorMsg)
      console.error("[v0] Trade execution error:", error)
    } finally {
      setIsExecuting(false)
    }
  }

  const handleOpenBroker = () => {
    window.open("https://zyrooption.com/register", "_blank", "noopener,noreferrer")
  }

  if (!currentSignal) {
    return (
<Card className="bg-transparent border-gray-700">
  <CardContent className="p-8">
  <div className="flex flex-col items-center justify-center text-center space-y-4">
  <TrendingUp className="w-16 h-16 text-purple-400 opacity-50" />
            <div>
              <h3 className="text-xl font-semibold text-gray-300">Nenhum Sinal Ativo</h3>
              <p className="text-gray-400 mt-2">Gere um sinal para executar operações</p>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  const isCompra = currentSignal.action === "COMPRA"

  return (
<Card className="bg-transparent border-gray-700">
  <CardHeader className="pb-6 pt-6">
  <div className="flex items-center justify-between">
    <CardTitle className="text-white flex items-center gap-2">
      <TrendingUp className="w-5 h-5 text-purple-400" />
      Executar Operação
    </CardTitle>
    {userBalance >= 500 && (
      <div className="flex items-center gap-2">
        <span className="text-xs text-gray-400">Ativa Auto</span>
        <button
          onClick={() => onAutoExecuteChange?.(!autoExecuteEnabled)}
          className={`relative w-11 h-6 rounded-full transition-colors duration-200 ${
            autoExecuteEnabled ? "bg-green-500" : "bg-gray-600"
          }`}
        >
          <span
            className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-md transform transition-transform duration-200 ${
              autoExecuteEnabled ? "translate-x-5" : "translate-x-0"
            }`}
          />
        </button>
      </div>
    )}
  </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-3">
          <label className="text-sm text-gray-400">Valor da Operação</label>
          <div className="space-y-2">
            <Input
              type="number"
              placeholder="Digite o valor (R$)"
              value={customAmount}
              onChange={handleCustomAmountChange}
              min="1"
              step="0.01"
              className="bg-slate-700/50 border-slate-600 text-white placeholder:text-gray-500"
            />
          </div>
          <div className="grid grid-cols-4 gap-2">
            {[10, 20, 50].map((amount) => (
              <button
                key={amount}
                onClick={() => {
                  setTradeAmount(amount)
                  setCustomAmount(amount.toString())
                }}
                className={`py-2 px-4 rounded-lg font-semibold transition-all ${
                  tradeAmount === amount
                    ? "bg-purple-500 text-white border-2 border-purple-400"
                    : "bg-slate-700/50 text-gray-300 border border-slate-600 hover:bg-slate-700"
                }`}
              >
                R$ {amount}
              </button>
            ))}
            <button
              onClick={() => {
                const balance = Math.floor(userBalance)
                if (balance > 0) {
                  setTradeAmount(balance)
                  setCustomAmount(balance.toString())
                }
              }}
              disabled={userBalance <= 0}
              className={`py-2 px-2 rounded-lg font-semibold transition-all text-xs ${
                tradeAmount === Math.floor(userBalance) && userBalance > 0
                  ? "bg-purple-500 text-white border-2 border-purple-400"
                  : "bg-slate-700/50 text-gray-300 border border-slate-600 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed"
              }`}
            >
              Total
            </button>
          </div>
          <div className="text-xs text-gray-500 text-center">Valor selecionado: R$ {tradeAmount.toFixed(2)}</div>
        </div>

        {executionStatus === "success" && (
          <Alert className="border-green-500 bg-green-500/10">
            <CheckCircle2 className="h-4 w-4 text-green-400" />
            <AlertDescription className="text-green-400">
              Operação executada com sucesso! Verifique seu histórico de trades.
            </AlertDescription>
          </Alert>
        )}

        {executionStatus === "error" && (
          <Alert className="border-red-500 bg-red-500/10">
            <AlertCircle className="h-4 w-4 text-red-400" />
            <AlertDescription className="text-red-400">{errorMessage}</AlertDescription>
          </Alert>
        )}

        <Button
          onClick={handleExecuteTrade}
          disabled={isExecuting || executionStatus === "success"}
          className={`w-full py-6 text-lg font-bold transition-all ${
            isCompra
              ? "bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700"
              : "bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700"
          } text-white disabled:opacity-50 disabled:cursor-not-allowed`}
        >
          {isExecuting ? (
            <div className="flex items-center gap-2">
              <Loader2 className="w-5 h-5 animate-spin" />
              Executando...
            </div>
          ) : executionStatus === "success" ? (
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5" />
              Executado com Sucesso
            </div>
          ) : (
            <div className="flex items-center gap-2">
              {isCompra ? <ArrowUp className="w-5 h-5" /> : <ArrowDown className="w-5 h-5" />}
              Executar {isCompra ? "COMPRA" : "VENDA"} na Corretora
            </div>
          )}
        </Button>

        <Button
          onClick={handleOpenBroker}
          variant="outline"
          className="w-full py-4 border-purple-500/30 hover:border-purple-400/50 bg-slate-800/50 hover:bg-slate-700/50 text-purple-400"
        >
          <ExternalLink className="w-5 h-5 mr-2" />
          Abrir Corretora em Nova Aba
        </Button>

        <p className="text-xs text-gray-500 text-center">
          A operação será executada imediatamente na sua conta conectada
        </p>
      </CardContent>
    </Card>
  )
}
