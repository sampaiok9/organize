"use client"

import { useEffect, useState, memo } from "react"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2 } from "lucide-react"
import { SignalAnalysisOverlay } from "@/components/signal-analysis-overlay"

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

interface Asset {
  value: string
  label: string
  symbol: string
}

interface User {
  balance: number
}

interface AssetAccuracy {
  [key: string]: number
}

interface SignalBoardProps {
  user: User
  selectedAsset: string
  setSelectedAsset: (asset: string) => void
  assets: Asset[]
  generateSignal: () => void
  canGenerateSignal: boolean
  isGenerating: boolean
  signals: Signal[]
  assetAccuracy: AssetAccuracy
  onSignalReady?: () => void
}

export const SignalBoard = memo(function SignalBoard({
  user,
  selectedAsset,
  setSelectedAsset,
  assets,
  generateSignal,
  canGenerateSignal,
  isGenerating,
  signals,
  assetAccuracy,
  onSignalReady,
}: SignalBoardProps) {
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [analysisCountdown, setAnalysisCountdown] = useState(0)
  const [signalCountdown, setSignalCountdown] = useState<string>("")
  const [expirationCountdown, setExpirationCountdown] = useState<string>("")
  const [isSignalExecuted, setIsSignalExecuted] = useState(false)
  const [timeOffset, setTimeOffset] = useState<number>(0)
  const activeSignal = signals.find((signal) => signal.status === "PENDENTE")

  useEffect(() => {
    const syncServerTime = async () => {
      try {
        const clientTime = Date.now()
        const response = await fetch("/api/server-time")
        const data = await response.json()
        const serverTime = data.serverTime
        const offset = serverTime - clientTime
        setTimeOffset(offset)
      } catch (error) {
        console.error("Failed to sync server time:", error)
      }
    }

    syncServerTime()
  }, [])

  useEffect(() => {
    if (activeSignal) {
      const updateCountdown = () => {
        const now = Date.now() + timeOffset
        const entryTime = activeSignal.startTime.getTime()
        const expireTime = activeSignal.expireAt.getTime()

        if (now < entryTime) {
          setIsSignalExecuted(false)
          const timeToEntry = entryTime - now
          const minutes = Math.floor(timeToEntry / 60000)
          const seconds = Math.floor((timeToEntry % 60000) / 1000)
          const countdown = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`
          setSignalCountdown(countdown)
          setExpirationCountdown("")
        } else if (now >= entryTime && now < expireTime) {
          if (!isSignalExecuted) {
            onSignalReady?.()
          }
          setIsSignalExecuted(true)
          setSignalCountdown("")
          const timeToExpire = expireTime - now
          const minutes = Math.floor(timeToExpire / 60000)
          const seconds = Math.floor((timeToExpire % 60000) / 1000)
          const countdown = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`
          setExpirationCountdown(countdown)
        } else {
          setIsSignalExecuted(false)
          setSignalCountdown("00:00")
          setExpirationCountdown("")
        }
      }

      updateCountdown()
      const interval = setInterval(updateCountdown, 500) // Reduzido para 500ms (mais preciso, menos pesado)

      return () => clearInterval(interval)
    } else {
      setSignalCountdown("")
      setExpirationCountdown("")
      setIsSignalExecuted(false)
    }
  }, [activeSignal, timeOffset, isSignalExecuted, onSignalReady])

  useEffect(() => {
    if (activeSignal) {
      const signalTime = activeSignal.startTime.getTime()
      const now = Date.now() + timeOffset
      const timeElapsed = now - signalTime

      if (timeElapsed >= 180000) {
        return
      }

      const timeRemaining = 180000 - timeElapsed
      const timeout = setTimeout(() => {
        // Signal will be handled by parent component
      }, timeRemaining)

      return () => clearTimeout(timeout)
    }
  }, [activeSignal, timeOffset])

  useEffect(() => {
    if (isAnalyzing && analysisCountdown > 0) {
      const timer = setTimeout(() => {
        setAnalysisCountdown(analysisCountdown - 1)
      }, 1000)
      return () => clearTimeout(timer)
    } else if (isAnalyzing && analysisCountdown === 0) {
      setIsAnalyzing(false)
      generateSignal()
    }
  }, [isAnalyzing, analysisCountdown])

  const handleGenerateSignal = () => {
    if (user.balance <= 0) {
      generateSignal()
      return
    }

    setIsAnalyzing(true)
    setAnalysisCountdown(30)
  }

  const selectedAssetData = assets.find((asset) => asset.value === selectedAsset)

  return (
    <Card className="bg-[#0f1b2e] border-gray-700">
      <CardHeader className="pb-6 pt-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/ChatGPT%20Image%2018%20de%20jan.%20de%202026%2C%2012_07_29-NQcroIW7jK7SgI2uDXeTw3pmSJ4pzS.png" alt="Apollo" className="h-8 object-contain tracking-widest" />
          </div>
          <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
            <div className="w-2 h-2 bg-green-400 rounded-full mr-2"></div>
            Ao Vivo
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {isAnalyzing && (
          <div className="relative bg-[#1a2332] rounded-lg border border-gray-700 overflow-hidden min-h-[300px] flex items-center justify-center">
            <SignalAnalysisOverlay 
              isVisible={isAnalyzing} 
              onComplete={() => {}}
            />
          </div>
        )}

        {activeSignal && !isAnalyzing && (
          <div className="bg-[#1a2332] rounded-lg p-4 border border-gray-700">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="text-sm text-gray-400">Ativo:</div>
                <div className="flex items-center gap-2">
                  <span className="text-white font-medium">{activeSignal.asset}</span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-sm text-gray-400">Horário da entrada</div>
                <div className="text-white font-medium">
                  {activeSignal.startTime.toLocaleTimeString("pt-BR", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-sm text-gray-400">Ação</div>
                <Badge
                  className={`${
                    activeSignal.action === "COMPRA" ? "bg-green-500 text-white" : "bg-red-500 text-white"
                  } font-medium`}
                >
                  {activeSignal.action}
                </Badge>
              </div>

              <div className="space-y-2">
                <div className="text-sm text-gray-400">Expiração</div>
                <div className="text-white font-medium">1M</div>
              </div>
            </div>
          </div>
        )}

        {!isAnalyzing && !activeSignal && (
          <div className="space-y-3 -mt-4">
            <label className="text-sm text-gray-400">Selecionar Ativo</label>
            <Select value={selectedAsset} onValueChange={setSelectedAsset}>
              <SelectTrigger className="bg-[#1a2332] border-gray-700 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-[#1a2332] border-gray-700">
                {assets.map((asset) => (
                  <SelectItem key={asset.value} value={asset.value} className="text-white hover:bg-gray-700">
                    <div className="flex items-center justify-between w-full gap-3">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                        {asset.label}
                      </div>
                      {assetAccuracy[asset.value] && (
                        <span className="text-green-400 font-semibold text-sm">
                          Assertividade: {assetAccuracy[asset.value]}%
                        </span>
                      )}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {user.balance > 0 ? (
          <Button
            onClick={handleGenerateSignal}
            disabled={!canGenerateSignal || isAnalyzing}
            className={`w-full h-14 text-lg font-semibold ${
              canGenerateSignal && !isAnalyzing
                ? "bg-gradient-to-r from-purple-700 to-purple-500 hover:from-purple-800 hover:to-purple-600 text-white"
                : activeSignal && !isSignalExecuted
                  ? "bg-blue-500/30 backdrop-blur-md border border-blue-400/40 cursor-default disabled:opacity-100 hover:bg-blue-500/30"
                  : "bg-gray-600 cursor-not-allowed disabled:opacity-100"
            } ${activeSignal && !isSignalExecuted ? "animate-pulse" : ""}`}
          >
            {isGenerating ? (
              <div className="flex items-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin" />
                Gerando Sinal...
              </div>
            ) : activeSignal ? (
              isSignalExecuted ? (
                <div className="flex items-center justify-center gap-3">
                  <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                  <span style={{ color: "#FFFFFF" }} className="font-medium">
                    Operação finaliza em
                  </span>
                  <span style={{ color: "#FFFFFF" }} className="font-medium tabular-nums">
                    {expirationCountdown}
                  </span>
                </div>
              ) : (
                <div className="flex items-center justify-center gap-3">
                  <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                  <span style={{ color: "#FFFFFF" }} className="font-medium">
                    Executar operação em
                  </span>
                  <span style={{ color: "#FFFFFF" }} className="font-medium tabular-nums">
                    {signalCountdown}
                  </span>
                </div>
              )
            ) : isAnalyzing ? (
              "ANALISANDO..."
            ) : (
              "GERAR SINAL"
            )}
          </Button>
        ) : (
          <div className="w-full h-14 flex items-center justify-center bg-red-500/20 border border-red-500/30 rounded-lg">
            <span className="text-red-400 font-medium">Saldo insuficiente para gerar sinal.</span>
          </div>
        )}
      </CardContent>
    </Card>
  )
})
