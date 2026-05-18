"use client"

import type React from "react"
import { toast } from "@/components/ui/use-toast"
import { AdminAssetRestrictions } from "@/components/admin-asset-restrictions"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Lock, Zap, TrendingUp, TrendingDown, RefreshCw, Clock, Trash2, Users, Shield } from "lucide-react"

interface Signal {
  id: string
  time: string
  asset: string
  action: "COMPRA" | "VENDA"
  expiration: string
  status: "PENDENTE" | "EXPIRADO"
  startTime: Date
  expireAt: Date
  forced?: boolean
}

interface QueuedSignal {
  id: string
  asset: string
  action: "COMPRA" | "VENDA"
  time?: string
  createdAt: Date
}

interface AssetConfig {
  symbol: string
  enabled: boolean
}

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [adminKey, setAdminKey] = useState("")
  const [error, setError] = useState("")
  const [forceSignalsEnabled, setForceSignalsEnabled] = useState(false)
  const [signals, setSignals] = useState<Signal[]>([])
  const [queuedSignals, setQueuedSignals] = useState<QueuedSignal[]>([])
  const [selectedAsset, setSelectedAsset] = useState("BTCUSDT")
  const [selectedAction, setSelectedAction] = useState<"COMPRA" | "VENDA">("COMPRA")
  const [signalTime, setSignalTime] = useState("")
  const [isGenerating, setIsGenerating] = useState(false)
  const [botAssets, setBotAssets] = useState<AssetConfig[]>([
    { symbol: "BTCUSD-OTC", enabled: true },
    { symbol: "LTCUSD-OTC", enabled: true },
    { symbol: "SOLUSD-OTC", enabled: true },
    { symbol: "BTCUSD", enabled: true },
    { symbol: "ETHUSD", enabled: true },
    { symbol: "XRPUSD", enabled: true },
  ])

  const [safetyProEmail, setSafetyProEmail] = useState("")
  const [safetyProName, setSafetyProName] = useState("")
  const [isSavingSafetyPro, setIsSavingSafetyPro] = useState(false)
  const [isGeneratingFakeUsers, setIsGeneratingFakeUsers] = useState(false)
  const [removeEmail, setRemoveEmail] = useState("")
  const [isRemovingSafetyPro, setIsRemovingSafetyPro] = useState(false)

  // Asset restriction management - removido (agora em AdminAssetRestrictions component)

  const assets = [
    { value: "bitcoin", label: "BTC/USDT (OTC)" },
    { value: "ethereum", label: "ETH/USDT (OTC)" },
    { value: "solana", label: "SOL/USDT (OTC)" },
    { value: "xrp", label: "XRP/USDT (OTC)" },
    { value: "BTCUSDT", label: "BTC/USDT" },
    { value: "ETHUSDT", label: "ETH/USDT" },
    { value: "ADAUSDT", label: "ADA/USDT" },
  ]

  useEffect(() => {
    const savedAuth = localStorage.getItem("admin_authenticated")
    const savedAdminKey = localStorage.getItem("adminKey")
    if (savedAuth === "true") {
      setIsAuthenticated(true)
      if (savedAdminKey) {
        setAdminKey(savedAdminKey)
      }
    }
  }, [])

  useEffect(() => {
    const loadSignals = () => {
      const savedSignals = localStorage.getItem("axecash_signals_v1")
      if (savedSignals) {
        const parsed = JSON.parse(savedSignals)
        const now = new Date()
        // Filter out expired signals
        const activeSignals = parsed
          .map((signal: any) => ({
            ...signal,
            startTime: new Date(signal.startTime),
            expireAt: new Date(signal.expireAt),
          }))
          .filter((signal: Signal) => signal.status !== "EXPIRADO" && signal.expireAt > now)

        setSignals(activeSignals)
        // Update localStorage with filtered signals
        if (activeSignals.length !== parsed.length) {
          localStorage.setItem("axecash_signals_v1", JSON.stringify(activeSignals))
        }
      } else {
        setSignals([])
      }
    }

    if (isAuthenticated) {
      loadSignals()
      const interval = setInterval(loadSignals, 2000)
      return () => clearInterval(interval)
    }
  }, [isAuthenticated])

  useEffect(() => {
    if (isAuthenticated) {
      const savedQueue = localStorage.getItem("axecash_forced_signals_queue")
      if (savedQueue) {
        const parsed = JSON.parse(savedQueue)
        setQueuedSignals(
          parsed.map((signal: any) => ({
            ...signal,
            createdAt: new Date(signal.createdAt),
          })),
        )
      }

      const savedState = localStorage.getItem("admin_force_signals_enabled")
      if (savedState) {
        setForceSignalsEnabled(JSON.parse(savedState))
      }
    }
  }, [isAuthenticated])

  useEffect(() => {
    const loadEnabledAssets = async () => {
      try {
        const response = await fetch("/api/admin/assets")
        const data = await response.json()
        console.log("[v0] Loaded assets from API:", data)
        setBotAssets((prevAssets) =>
          prevAssets.map((asset) => ({
            ...asset,
            enabled: data[asset.symbol] ?? true,
          })),
        )
      } catch (error) {
        console.error("Erro ao carregar ativos:", error)
      }
    }
    loadEnabledAssets()
  }, [])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    console.log("[v0] Admin - Attempting login with key:", adminKey.substring(0, 3) + "***")

    try {
      const response = await fetch("/api/admin/validate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ adminKey }),
      })

      console.log("[v0] Admin - Response status:", response.status)
      const data = await response.json()
      console.log("[v0] Admin - Response data:", data)

      if (data.valid) {
        console.log("[v0] Admin - Login successful")
        setIsAuthenticated(true)
        localStorage.setItem("admin_authenticated", "true")
        localStorage.setItem("adminKey", adminKey)
      } else {
        console.log("[v0] Admin - Login failed: invalid key")
        setError("Chave de administrador inválida")
      }
    } catch (error) {
      console.error("[v0] Admin - Login error:", error)
      setError("Erro ao validar chave de administrador")
    }
  }

  const toggleForceSignals = () => {
    const newState = !forceSignalsEnabled
    setForceSignalsEnabled(newState)
    localStorage.setItem("admin_force_signals_enabled", JSON.stringify(newState))
  }

  const forceGenerateSignal = () => {
    if (!forceSignalsEnabled) {
      return
    }

    setIsGenerating(true)

    setTimeout(() => {
      const selectedAssetData = assets.find((asset) => asset.value === selectedAsset)

      const newQueuedSignal: QueuedSignal = {
        id: Date.now().toString(),
        asset: selectedAssetData?.label || "BTC/USDT",
        action: selectedAction,
        time: signalTime || undefined,
        createdAt: new Date(),
      }

      const updatedQueue = [...queuedSignals, newQueuedSignal]
      setQueuedSignals(updatedQueue)
      localStorage.setItem("axecash_forced_signals_queue", JSON.stringify(updatedQueue))

      setSignalTime("")
      setIsGenerating(false)
    }, 500)
  }

  const removeFromQueue = (id: string) => {
    const updatedQueue = queuedSignals.filter((signal) => signal.id !== id)
    setQueuedSignals(updatedQueue)
    localStorage.setItem("axecash_forced_signals_queue", JSON.stringify(updatedQueue))
  }

  const clearAllSignals = () => {
    localStorage.removeItem("axecash_signals_v1")
    setSignals([])
  }

  const clearQueue = () => {
    localStorage.removeItem("axecash_forced_signals_queue")
    setQueuedSignals([])
  }

  const generateFakeUsers = async () => {
    setIsGeneratingFakeUsers(true)
    try {
      const response = await fetch("/api/admin/generate-fake-users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ adminKey, clearPrevious: true }),
      })

      const data = await response.json()

      if (response.ok && data.success) {
        toast({
          title: "Sucesso!",
          description: `${data.count} usuários fake criados com sucesso na lista de espera (emails com nomes reais)`,
          variant: "default",
        })
      } else {
        toast({
          title: "Erro",
          description: data.error || "Erro ao gerar usuários fake",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("[v0] Error generating fake users:", error)
      toast({
          title: "Erro",
          description: "Erro ao conectar com o servidor",
          variant: "destructive",
        })
    } finally {
      setIsGeneratingFakeUsers(false)
    }
  }

  const toggleBotAsset = async (symbol: string) => {
    console.log("[v0] toggleBotAsset - adminKey from state:", adminKey ? "exists" : "empty")
    const keyFromStorage = localStorage.getItem("adminKey")
    console.log("[v0] toggleBotAsset - adminKey from localStorage:", keyFromStorage ? "exists" : "empty")

    const keyToUse = adminKey || keyFromStorage
    console.log("[v0] toggleBotAsset - keyToUse length:", keyToUse?.length || 0)

    if (!keyToUse) {
      toast({
        title: "Sessão expirada",
        description: "Por favor, faça login novamente",
        variant: "destructive",
      })
      setIsAuthenticated(false)
      localStorage.removeItem("admin_authenticated")
      return
    }

    // Update UI optimistically
    const previousState = [...botAssets]
    setBotAssets((prev) =>
      prev.map((asset) => (asset.symbol === symbol ? { ...asset, enabled: !asset.enabled } : asset)),
    )

    try {
      const response = await fetch("/api/admin/assets", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          symbol,
          enabled: !botAssets.find((a) => a.symbol === symbol)?.enabled,
          adminKey: keyToUse,
        }),
      })

      console.log("[v0] toggleBotAsset - Response status:", response.status)
      const data = await response.json()
      console.log("[v0] toggleBotAsset - Error response:", data)

      if (!response.ok) {
        throw new Error(data.error || "Falha ao salvar configuração")
      }

      toast({
        title: "Configuração atualizada",
        description: `${symbol} ${botAssets.find((a) => a.symbol === symbol)?.enabled ? "desativado" : "ativado"} com sucesso`,
      })
    } catch (error: any) {
      console.error("[v0] Error saving asset configuration:", error.message)
      // Revert on error
      setBotAssets(previousState)
      toast({
        title: "Erro ao salvar",
        description: error.message,
        variant: "destructive",
      })
    }
  }

  const getAssetDisplayName = (symbol: string) => {
    const names: { [key: string]: string } = {
      BTCUSD: "Bitcoin (BTC/USD)",
      ETHUSD: "Ethereum (ETH/USD)",
      XRPUSD: "Ripple (XRP/USD)",
      "BTCUSD-OTC": "Bitcoin (BTC/USD-OTC)",
      "LTCUSD-OTC": "Litecoin (LTC/USD-OTC)",
      "SOLUSD-OTC": "Solana (SOL/USD-OTC)",
    }
    return names[symbol] || symbol
  }

  const handleActivateSafetyPro = async () => {
    if (!safetyProEmail.trim()) {
      toast({
        title: "Erro",
        description: "Digite um email válido",
        variant: "destructive",
      })
      return
    }

    setIsSavingSafetyPro(true)

    try {
      const response = await fetch("/api/user/safety-pro", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: safetyProEmail.trim(),
          adminKey: adminKey,
          action: "activate",
        }),
      })

      const data = await response.json()

      if (data.success) {
        toast({
          title: "Sucesso",
          description: `Safety Pro ativado para ${safetyProEmail}`,
        })
        setSafetyProEmail("")
        setSafetyProName("")
      } else {
        toast({
          title: "Erro",
          description: data.error || "Erro ao ativar Safety Pro",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("[v0] Error activating Safety Pro:", error)
      toast({
        title: "Erro",
        description: "Erro ao ativar Safety Pro",
        variant: "destructive",
      })
    } finally {
      setIsSavingSafetyPro(false)
    }
  }

  const handleRemoveSafetyPro = async () => {
    if (!removeEmail.trim()) {
      toast({
        title: "Erro",
        description: "Digite um email válido",
        variant: "destructive",
      })
      return
    }

    if (!confirm(`Tem certeza que deseja REMOVER Safety Pro do usuário ${removeEmail}? Esta ação não pode ser desfeita.`)) {
      return
    }

    setIsRemovingSafetyPro(true)

    try {
      const response = await fetch("/api/user/safety-pro", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: removeEmail.trim(),
          adminKey: adminKey,
          action: "deactivate",
        }),
      })

      const data = await response.json()

      if (data.success) {
        toast({
          title: "Sucesso",
          description: `Safety Pro removido de ${removeEmail}`,
          variant: "default",
        })
        setRemoveEmail("")
      } else {
        toast({
          title: "Erro",
          description: data.error || "Erro ao remover Safety Pro",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("[v0] Error removing Safety Pro:", error)
      toast({
        title: "Erro",
        description: "Erro ao remover Safety Pro",
        variant: "destructive",
      })
    } finally {
      setIsRemovingSafetyPro(false)
    }
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#0a1628] flex items-center justify-center p-4">
        <Card className="w-full bg-[#0f1b2e] border-gray-700">
          <CardHeader className="pt-6 space-y-1">
            <div className="flex items-center justify-center mb-4">
              <div className="w-12 h-12 bg-purple-500/20 rounded-full flex items-center justify-center">
                <Lock className="w-6 h-6 text-purple-400" />
              </div>
            </div>
            <CardTitle className="text-2xl text-center text-white">Painel de Administração</CardTitle>
            <CardDescription className="text-center text-gray-400">
              Digite a chave de administrador para acessar
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="adminKey" className="text-white">
                  Chave de Administrador
                </Label>
                <Input
                  id="adminKey"
                  type="password"
                  placeholder="Digite a chave"
                  value={adminKey}
                  onChange={(e) => setAdminKey(e.target.value)}
                  className="bg-[#1a2942] border-gray-600 text-white placeholder:text-gray-500"
                />
              </div>

              {error && (
                <Alert className="border-red-500 bg-red-500/10">
                  <AlertDescription className="text-red-400">{error}</AlertDescription>
                </Alert>
              )}

              <Button type="submit" className="w-full bg-purple-600 hover:bg-purple-700 text-white">
                Acessar Painel
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    )
  }

  const activeSignals = signals.filter((s) => s.status === "PENDENTE")

  return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white p-6">
        <div className="w-full mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white">Painel Administrativo</h1>
            <p className="text-gray-400 mt-1">Gerencie sinais e usuários</p>
          </div>
          <Button
            onClick={() => {
              if (confirm("Tem certeza que deseja limpar TODOS os sinais e cache? Esta ação não pode ser desfeita.")) {
                clearAllSignals()
                clearQueue()
                toast({
                  title: "Cache Limpo",
                  description: "Todos os sinais e cache foram removidos com sucesso.",
                })
              }
            }}
            className="bg-red-500 hover:bg-red-600 text-white"
          >
            <Trash2 className="w-4 h-4 mr-2" />
            Limpar Cache
          </Button>
        </div>

        <AdminAssetRestrictions />

        <Card className="bg-[#0f1b2e] border-gray-700 w-full">
          <CardHeader className="pt-6">
            <CardTitle className="text-white flex items-center gap-2">
              <Zap className="w-5 h-5 text-yellow-400" />
              Controle de Sinais Forçados
            </CardTitle>
            <CardDescription className="text-gray-400">
              Ative para criar uma fila de sinais que aparecerão quando usuários clicarem em "Gerar Sinal"
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between p-4 bg-[#1a2942] rounded-lg">
              <div className="space-y-1">
                <Label htmlFor="force-toggle" className="text-white font-medium">
                  Modo de Sinais Forçados
                </Label>
                <p className="text-sm text-gray-400">
                  {forceSignalsEnabled ? "Ativado - Sinais serão adicionados à fila" : "Desativado"}
                </p>
              </div>
              <Switch
                id="force-toggle"
                checked={forceSignalsEnabled}
                onCheckedChange={toggleForceSignals}
                className="data-[state=checked]:bg-green-500"
              />
            </div>

            {forceSignalsEnabled && (
              <div className="space-y-4 p-4 bg-green-500/10 border border-green-500/30 rounded-lg">
                <div className="flex items-center gap-2 text-green-400">
                  <Zap className="w-4 h-4" />
                  <span className="font-medium">Modo Forçado Ativo</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="asset" className="text-white">
                      Ativo
                    </Label>
                    <select
                      id="asset"
                      value={selectedAsset}
                      onChange={(e) => setSelectedAsset(e.target.value)}
                      className="w-full px-3 py-2 bg-[#1a2942] border border-gray-600 rounded-lg text-white"
                    >
                      {assets.map((asset) => (
                        <option key={asset.value} value={asset.value}>
                          {asset.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="action" className="text-white">
                      Ação
                    </Label>
                    <select
                      id="action"
                      value={selectedAction}
                      onChange={(e) => setSelectedAction(e.target.value as "COMPRA" | "VENDA")}
                      className="w-full px-3 py-2 bg-[#1a2942] border border-gray-600 rounded-lg text-white"
                    >
                      <option value="COMPRA">COMPRA</option>
                      <option value="VENDA">VENDA</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="signalTime" className="text-white flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      Horário do Sinal
                    </Label>
                    <Input
                      id="signalTime"
                      type="time"
                      value={signalTime}
                      onChange={(e) => setSignalTime(e.target.value)}
                      className="bg-[#1a2942] border-gray-600 text-white"
                      placeholder="HH:MM"
                    />
                    <p className="text-xs text-gray-400">Deixe vazio para usar o padrão (2 min)</p>
                  </div>
                </div>

                <Button
                  onClick={forceGenerateSignal}
                  disabled={isGenerating}
                  className="w-full bg-green-600 hover:bg-green-700 text-white"
                >
                  {isGenerating ? (
                    <>
                      <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                      Adicionando à Fila...
                    </>
                  ) : (
                    <>
                      <Zap className="w-4 h-4 mr-2" />
                      Adicionar Sinal à Fila
                    </>
                  )}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="bg-slate-900/50 border-slate-800 w-full">
          <CardHeader className="pt-6">
            <CardTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-yellow-500" />
              Cadastrar Safety Pro Manualmente
            </CardTitle>
            <CardDescription>Ativar Safety Pro para um usuário específico</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="safetyProEmail">Email do Usuário *</Label>
                  <Input
                    id="safetyProEmail"
                    type="email"
                    placeholder="usuario@exemplo.com"
                    value={safetyProEmail}
                    onChange={(e) => setSafetyProEmail(e.target.value)}
                    className="bg-slate-800 border-slate-700"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="safetyProName">Nome (opcional)</Label>
                  <Input
                    id="safetyProName"
                    type="text"
                    placeholder="Nome do usuário"
                    value={safetyProName}
                    onChange={(e) => setSafetyProName(e.target.value)}
                    className="bg-slate-800 border-slate-700"
                  />
                </div>
              </div>
              <Button
                onClick={handleActivateSafetyPro}
                disabled={isSavingSafetyPro || !safetyProEmail.trim()}
                className="w-full bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600"
              >
                {isSavingSafetyPro ? (
                  <>
                    <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                    Ativando...
                  </>
                ) : (
                  <>
                    <Zap className="mr-2 h-4 w-4" />
                    Ativar Safety Pro
                  </>
                )}
              </Button>
              <Alert className="bg-slate-800/50 border-slate-700">
                <AlertDescription className="text-sm text-slate-300">
                  Ao ativar manualmente, o usuário terá acesso imediato ao Safety Pro sem necessidade de pagamento. Use
                  apenas para casos especiais, brindes ou testes.
                </AlertDescription>
              </Alert>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-900/50 border-slate-800 border-red-500/30 w-full">
          <CardHeader className="pt-6">
            <CardTitle className="flex items-center gap-2 text-red-400">
              <Trash2 className="h-5 w-5" />
              Remover Safety Pro do Cadastro
            </CardTitle>
            <CardDescription>Desativar Safety Pro para um usuário específico</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="removeEmail">Email do Usuário *</Label>
                <Input
                  id="removeEmail"
                  type="email"
                  placeholder="usuario@exemplo.com"
                  value={removeEmail}
                  onChange={(e) => setRemoveEmail(e.target.value)}
                  className="bg-slate-800 border-slate-700"
                />
              </div>
              <Button
                onClick={handleRemoveSafetyPro}
                disabled={isRemovingSafetyPro || !removeEmail.trim()}
                className="w-full bg-red-600 hover:bg-red-700"
              >
                {isRemovingSafetyPro ? (
                  <>
                    <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                    Removendo...
                  </>
                ) : (
                  <>
                    <Trash2 className="mr-2 h-4 w-4" />
                    Remover Safety Pro
                  </>
                )}
              </Button>
              <Alert className="bg-red-500/10 border-red-500/30">
                <AlertDescription className="text-sm text-red-300">
                  <strong>Atenção:</strong> Esta ação removerá o acesso ao Safety Pro do usuário imediatamente. A ação não pode ser desfeita.
                </AlertDescription>
              </Alert>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-[#0f1b2e] border-gray-700">
          <CardHeader className="pt-6 flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-white">Fila de Sinais Forçados</CardTitle>
              <CardDescription className="text-gray-400">
                Sinais que aparecerão quando usuários clicarem em "Gerar Sinal"
              </CardDescription>
            </div>
            {queuedSignals.length > 0 && (
              <Button
                variant="outline"
                onClick={clearQueue}
                className="bg-transparent border-red-500/50 text-red-400 hover:bg-red-500/10"
              >
                Limpar Fila
              </Button>
            )}
          </CardHeader>
          <CardContent>
            {queuedSignals.length === 0 ? (
              <div className="text-center py-8 text-gray-400">Nenhum sinal na fila</div>
            ) : (
              <div className="space-y-3">
                {queuedSignals.map((signal, index) => (
                  <div
                    key={signal.id}
                    className="flex items-center justify-between p-4 bg-[#1a2942] rounded-lg border border-gray-700"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-8 h-8 rounded-full bg-purple-500/20 flex items-center justify-center">
                        <span className="text-purple-400 font-bold text-sm">{index + 1}</span>
                      </div>
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          signal.action === "COMPRA" ? "bg-green-500/20" : "bg-red-500/20"
                        }`}
                      >
                        {signal.action === "COMPRA" ? (
                          <TrendingUp className="w-5 h-5 text-green-400" />
                        ) : (
                          <TrendingDown className="w-5 h-5 text-red-400" />
                        )}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-white">{signal.asset}</span>
                          <Badge
                            className={`${
                              signal.action === "COMPRA"
                                ? "bg-green-500/20 text-green-400 border-green-500/30"
                                : "bg-red-500/20 text-red-400 border-red-500/30"
                            }`}
                          >
                            {signal.action}
                          </Badge>
                        </div>
                        <div className="text-sm text-gray-400">
                          {signal.time ? `Horário: ${signal.time}` : "Horário padrão (2 min)"}
                        </div>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeFromQueue(signal.id)}
                      className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="bg-[#0f1b2e] border-gray-700">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-400">Sinais na Fila</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-purple-400">{queuedSignals.length}</div>
            </CardContent>
          </Card>

          <Card className="bg-[#0f1b2e] border-gray-700">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-400">Sinais Ativos</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-400">{activeSignals.length}</div>
            </CardContent>
          </Card>
        </div>

        <Card className="bg-[#0f1b2e] border-gray-700">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-white">Sinais Ativos</CardTitle>
              <CardDescription className="text-gray-400">Sinais atualmente ativos na plataforma</CardDescription>
            </div>
            {activeSignals.length > 0 && (
              <Button
                variant="outline"
                onClick={clearAllSignals}
                className="bg-transparent border-red-500/50 text-red-400 hover:bg-red-500/10"
              >
                Limpar Todos
              </Button>
            )}
          </CardHeader>
          <CardContent>
            {activeSignals.length === 0 ? (
              <div className="text-center py-8 text-gray-400">Nenhum sinal ativo</div>
            ) : (
              <div className="space-y-3">
                {activeSignals.map((signal) => (
                  <div
                    key={signal.id}
                    className="flex items-center justify-between p-4 bg-[#1a2942] rounded-lg border border-gray-700"
                  >
                    <div className="flex items-center gap-4">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          signal.action === "COMPRA" ? "bg-green-500/20" : "bg-red-500/20"
                        }`}
                      >
                        {signal.action === "COMPRA" ? (
                          <TrendingUp className="w-5 h-5 text-green-400" />
                        ) : (
                          <TrendingDown className="w-5 h-5 text-red-400" />
                        )}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-white">{signal.asset}</span>
                          {signal.forced && (
                            <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30 text-xs">
                              Forçado
                            </Badge>
                          )}
                        </div>
                        <div className="text-sm text-gray-400">
                          {signal.time} • {signal.expiration}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge
                        className={`${
                          signal.action === "COMPRA"
                            ? "bg-green-500/20 text-green-400 border-green-500/30"
                            : "bg-red-500/20 text-red-400 border-red-500/30"
                        }`}
                      >
                        {signal.action}
                      </Badge>
                      <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30">{signal.status}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
