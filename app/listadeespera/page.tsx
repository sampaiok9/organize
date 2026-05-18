"use client"

import { Calendar } from "@/components/ui/calendar"
import { DollarSign, User, Mail, Lock, Trophy, Medal, Users, RefreshCw, LogOut, Loader2, Eye, EyeOff, Trash2 } from "lucide-react"
import type React from "react"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"

interface WaitlistEntry {
  id: string
  nome_completo: string
  usuario_telegram: string
  email: string
  valor_depositado: number
  saldo_atual: number
  created_at: string
}

export default function ListaDeEsperaPage() {
  const router = useRouter()
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [adminKey, setAdminKey] = useState("")
  const [inputKey, setInputKey] = useState("")
  const [error, setError] = useState("")
  const [entries, setEntries] = useState<WaitlistEntry[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [visiblePasswords, setVisiblePasswords] = useState<Set<string>>(new Set())

  useEffect(() => {
    const savedAuth = localStorage.getItem("listadeespera_authenticated")
    const savedKey = localStorage.getItem("listadeespera_key")
    if (savedAuth === "true" && savedKey) {
      setIsAuthenticated(true)
      setAdminKey(savedKey)
      fetchWaitlist(savedKey)
    }
  }, [])

  const fetchWaitlist = async (key: string) => {
    setIsLoading(true)
    setError("")
    try {
      console.log("[v0] Fetching waitlist with key:", key?.substring(0, 3) + "***")
      const response = await fetch(`/api/admin/waitlist?adminKey=${encodeURIComponent(key)}`)
      console.log("[v0] Fetch response status:", response.status)
      const data = await response.json()
      console.log("[v0] Fetch response data:", data)

      if (response.ok && data.success) {
        console.log("[v0] Setting entries:", data.data?.length || 0, "items")
        setEntries(data.data || [])
        setVisiblePasswords(new Set())
      } else {
        console.error("[v0] Response not ok or not success", { ok: response.ok, success: data.success, data })
        setError("Erro ao carregar dados")
      }
    } catch (error) {
      console.error("[v0] Error fetching waitlist:", error)
      setError("Erro ao carregar dados")
    } finally {
      setIsLoading(false)
    }
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    try {
      const response = await fetch("/api/admin/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ adminKey: inputKey }),
      })

      const data = await response.json()

      if (data.valid) {
        setIsAuthenticated(true)
        setAdminKey(inputKey)
        localStorage.setItem("listadeespera_authenticated", "true")
        localStorage.setItem("listadeespera_key", inputKey)
        fetchWaitlist(inputKey)
      } else {
        setError("Chave de administrador inválida")
      }
    } catch (error) {
      console.error("Login error:", error)
      setError("Erro ao validar chave de administrador")
    }
  }

  const handleLogout = () => {
    setIsAuthenticated(false)
    setAdminKey("")
    setInputKey("")
    setEntries([])
    localStorage.removeItem("listadeespera_authenticated")
    localStorage.removeItem("listadeespera_key")
    router.push("/token")
  }

  const handleDelete = async (id: string, email: string) => {
    if (!confirm(`Tem certeza que deseja deletar o usuário ${email}?`)) {
      return
    }

    try {
      console.log("[v0] Deleting user with id:", id)
      const response = await fetch(`/api/admin/waitlist/${id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          "X-Admin-Key": adminKey,
        },
      })

      const data = await response.json()

      if (response.ok && data.success) {
        console.log("[v0] User deleted successfully")
        setEntries((prevEntries) => prevEntries.filter((entry) => entry.id !== id))
      } else {
        alert("Erro ao deletar usuário")
      }
    } catch (error) {
      console.error("[v0] Error deleting user:", error)
      alert("Erro ao deletar usuário")
    }
  }

  const togglePasswordVisibility = (id: string) => {
    setVisiblePasswords((prev) => {
      const newSet = new Set(prev)
      if (newSet.has(id)) {
        newSet.delete(id)
      } else {
        newSet.add(id)
      }
      return newSet
    })
  }

  const maskEmail = (email: string): string => {
    const [user, domain] = email.split("@")
    const visibleChars = Math.max(1, Math.floor(user.length / 3))
    const masked = user.substring(0, visibleChars) + "*".repeat(user.length - visibleChars)
    return `${masked}@${domain}`
  }

  const getRankingBadge = (position: number) => {
    if (position === 1) return { icon: Trophy, color: "text-yellow-400", bgColor: "bg-yellow-500/20", label: "🥇 1º" }
    if (position === 2) return { icon: Medal, color: "text-gray-300", bgColor: "bg-gray-500/20", label: "🥈 2º" }
    if (position === 3) return { icon: Medal, color: "text-orange-400", bgColor: "bg-orange-500/20", label: "🥉 3º" }
    return { icon: Users, color: "text-white/60", bgColor: "bg-white/10", label: `#${position}` }
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#0B0F14] flex items-center justify-center p-4">
        <Card className="w-full max-w-md bg-[#0E1222] border-white/10 p-8 rounded-2xl">
          <div className="flex items-center justify-center mb-6">
            <div className="w-16 h-16 bg-purple-500/20 rounded-full flex items-center justify-center">
              <Trophy className="w-8 h-8 text-purple-400" />
            </div>
          </div>

          <h1 className="text-2xl font-bold text-white text-center mb-2">Ranking de Alavancagem</h1>
          <p className="text-white/60 text-center mb-6">Digite a chave de administrador para acessar</p>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="adminKey" className="text-white">
                Chave de Administrador
              </Label>
              <Input
                id="adminKey"
                type="password"
                placeholder="Digite a chave"
                value={inputKey}
                onChange={(e) => setInputKey(e.target.value)}
                className="bg-[#1a1f2e] border-white/10 text-white placeholder:text-white/40 h-12 rounded-xl"
              />
            </div>

            {error && (
              <Alert className="border-red-500/30 bg-red-500/10">
                <AlertDescription className="text-red-400">{error}</AlertDescription>
              </Alert>
            )}

            <Button
              type="submit"
              className="w-full h-12 rounded-xl font-medium bg-gradient-to-r from-purple-600 to-violet-500 hover:from-purple-700 hover:to-violet-600 text-white border-0"
            >
              Acessar
            </Button>
          </form>
        </Card>
      </div>
    )
  }

  // Sort entries by saldo_atual (descending) for ranking
  const sortedEntries = [...entries].sort((a, b) => b.saldo_atual - a.saldo_atual)

  return (
    <div className="min-h-screen bg-[#0B0F14] text-white">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-violet-500 py-6 px-4 shadow-lg">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
              <Trophy className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">Ranking de Alavancagem</h1>
              <p className="text-white/80 text-sm">Lista de espera   </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button
              onClick={() => fetchWaitlist(adminKey)}
              variant="outline"
              className="bg-white/20 hover:bg-white/30 text-white border-white/30"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Atualizar
            </Button>
            <Button
              onClick={handleLogout}
              variant="outline"
              className="bg-white/20 hover:bg-white/30 text-white border-white/30"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Sair
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card className="bg-[#0E1222] border-white/10 p-6 rounded-xl">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center">
                <Users className="w-6 h-6 text-blue-400" />
              </div>
              <div>
                <p className="text-white/60 text-sm">Total de Inscritos</p>
                <p className="text-2xl font-bold text-white">{entries.length}</p>
              </div>
            </div>
          </Card>

          <Card className="bg-[#0E1222] border-white/10 p-6 rounded-xl">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-yellow-500/20 rounded-lg flex items-center justify-center">
                <Trophy className="w-6 h-6 text-yellow-400" />
              </div>
              <div>
                <p className="text-white/60 text-sm">Maior Saldo</p>
                <p className="text-lg font-semibold text-white">
                  {sortedEntries[0] ? `R$ ${sortedEntries[0].saldo_atual.toFixed(2)}` : "N/A"}
                </p>
              </div>
            </div>
          </Card>

          <Card className="bg-[#0E1222] border-white/10 p-6 rounded-xl">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-green-400" />
              </div>
              <div>
                <p className="text-white/60 text-sm">Saldo Total</p>
                <p className="text-lg font-semibold text-white">
                  R$ {entries.reduce((sum, e) => sum + e.saldo_atual, 0).toFixed(2)}
                </p>
              </div>
            </div>
          </Card>
        </div>

        {/* Table */}
        <Card className="bg-[#0E1222] border-white/10 rounded-xl overflow-hidden">
          <div className="p-6 border-b border-white/10">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Trophy className="w-5 h-5 text-yellow-400" />
              Ranking de Alavancagem
            </h2>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 text-purple-400 animate-spin" />
              <span className="ml-3 text-white/60">Carregando dados...</span>
            </div>
          ) : entries.length === 0 ? (
            <div className="p-12 text-center">
              <Users className="w-12 h-12 text-white/20 mx-auto mb-4" />
              <p className="text-white/60">Nenhum cadastro encontrado</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-white/5">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-medium text-white/80 w-20">Posição</th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-white/80">Email</th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-white/80">Saldo / Banca</th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-white/80">Senha</th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-white/80">Data de Cadastro</th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-white/80 w-20">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {sortedEntries.map((entry, index) => {
                    const badge = getRankingBadge(index + 1)
                    const isPasswordVisible = visiblePasswords.has(entry.id)

                    return (
                      <tr
                        key={entry.id}
                        className={`hover:bg-white/5 transition-colors ${
                          index === 0 ? "bg-yellow-500/5" : index === 1 ? "bg-gray-500/5" : index === 2 ? "bg-orange-500/5" : ""
                        }`}
                      >
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center gap-1 px-3 py-1 rounded-lg ${badge.bgColor} ${badge.color} font-bold text-sm`}
                          >
                            {badge.label}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-white font-medium">{maskEmail(entry.email)}</td>
                        <td className="px-6 py-4">
                          <span className="inline-flex items-center gap-2 px-3 py-1 bg-green-500/20 text-green-400 rounded-lg font-medium">
                            R$ {entry.saldo_atual.toFixed(2)}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <span
                              className={`font-mono text-sm ${isPasswordVisible ? "text-white/80" : "text-white/60"}`}
                            >
                              {isPasswordVisible ? "••••••••" : "••••••••"}
                            </span>
                            <button
                              onClick={() => togglePasswordVisibility(entry.id)}
                              className="p-1 hover:bg-white/10 rounded-lg transition-colors"
                              title="Alternar visualização de senha"
                            >
                              {isPasswordVisible ? (
                                <Eye className="w-4 h-4 text-blue-400" />
                              ) : (
                                <EyeOff className="w-4 h-4 text-white/60" />
                              )}
                            </button>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-white/80 text-sm">
                          {new Date(entry.created_at).toLocaleDateString("pt-BR", {
                            year: "numeric",
                            month: "2-digit",
                            day: "2-digit",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </td>
                        <td className="px-6 py-4">
                          <button
                            onClick={() => handleDelete(entry.id, entry.email)}
                            className="p-2 hover:bg-red-500/20 rounded-lg transition-colors"
                            title="Deletar usuário"
                          >
                            <Trash2 className="w-4 h-4 text-red-400" />
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}

        </Card>
      </div>
    </div>
  )
}
