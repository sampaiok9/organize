"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Lock, Save, Trash2, ExternalLink, Clock } from "lucide-react"
import { useRouter } from "next/navigation"

export default function AdminLivePage() {
  const router = useRouter()
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [adminKey, setAdminKey] = useState("")
  const [liveUrl, setLiveUrl] = useState("")
  const [scheduledTime, setScheduledTime] = useState("10:15")
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    const savedKey = sessionStorage.getItem("admin_key")
    if (savedKey) {
      setAdminKey(savedKey)
      fetchCurrentLiveData(savedKey)
    }
  }, [])

  const fetchCurrentLiveData = async (key: string) => {
    try {
      const response = await fetch("/api/admin/live", {
        headers: {
          "admin-key": key,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setLiveUrl(data.url || "")
        setScheduledTime(data.scheduledTime || "10:15")
        setIsAuthenticated(true)
      } else {
        sessionStorage.removeItem("admin_key")
        setIsAuthenticated(false)
      }
    } catch (error) {
      console.error("[v0] Error fetching live data:", error)
    }
  }

  const handleLogin = async () => {
    setError("")
    setIsLoading(true)

    try {
      // Try to fetch with the provided key - if it works, the key is valid
      const response = await fetch("/api/admin/live", {
        headers: {
          "admin-key": adminKey,
        },
      })

      if (response.ok) {
        sessionStorage.setItem("admin_key", adminKey)
        const data = await response.json()
        setLiveUrl(data.url || "")
        setScheduledTime(data.scheduledTime || "10:15")
        setIsAuthenticated(true)
        setError("")
      } else {
        setError("Chave de administrador inválida")
      }
    } catch (error) {
      setError("Erro ao validar chave de administrador")
    } finally {
      setIsLoading(false)
    }
  }

  const handlePublish = async () => {
    setIsLoading(true)
    setError("")
    setSuccess("")

    try {
      const response = await fetch("/api/admin/live", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "admin-key": adminKey,
        },
        body: JSON.stringify({
          url: liveUrl,
          scheduledTime,
        }),
      })

      if (response.ok) {
        setSuccess("Link da live publicado com sucesso!")
        setTimeout(() => setSuccess(""), 3000)
      } else {
        const data = await response.json()
        setError(data.error || "Erro ao publicar link")
      }
    } catch (error) {
      setError("Erro ao publicar link")
    } finally {
      setIsLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm("Tem certeza que deseja remover o link da live?")) return

    setIsLoading(true)
    setError("")
    setSuccess("")

    try {
      const response = await fetch("/api/admin/live", {
        method: "DELETE",
        headers: {
          "admin-key": adminKey,
        },
      })

      if (response.ok) {
        setLiveUrl("")
        setSuccess("Link removido com sucesso!")
        setTimeout(() => setSuccess(""), 3000)
      } else {
        setError("Erro ao remover link")
      }
    } catch (error) {
      setError("Erro ao remover link")
    } finally {
      setIsLoading(false)
    }
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#0a1628] flex items-center justify-center p-4">
        <div className="bg-[#1a2332] rounded-2xl p-8 max-w-md w-full border border-gray-700">
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 bg-purple-600/20 rounded-full flex items-center justify-center">
              <Lock className="w-8 h-8 text-purple-400" />
            </div>
          </div>

          <h1 className="text-2xl font-bold text-white mb-2 text-center">Gerenciamento de Live</h1>
          <p className="text-gray-400 text-sm mb-6 text-center">Digite a chave de administrador para acessar</p>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Chave de Administrador</label>
              <Input
                type="password"
                value={adminKey}
                onChange={(e) => setAdminKey(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                placeholder="Digite a chave"
                className="bg-[#0f1b2e] border-gray-600 text-white"
              />
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 text-red-400 text-sm">{error}</div>
            )}

            <Button
              onClick={handleLogin}
              disabled={isLoading}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white"
            >
              {isLoading ? "Validando..." : "Acessar Painel"}
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0a1628] p-6">
      <div className="max-w-4xl mx-auto">
        <div className="bg-[#1a2332] rounded-2xl p-8 border border-gray-700">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">Gerenciamento de Live Diária</h1>
              <p className="text-gray-400">Publique ou remova o link do Google Meet para a live</p>
            </div>
            <Button
              onClick={() => {
                sessionStorage.removeItem("admin_key")
                setIsAuthenticated(false)
                setAdminKey("")
              }}
              variant="outline"
              className="border-gray-600 text-gray-400 hover:bg-gray-800"
            >
              Sair
            </Button>
          </div>

          <div className="space-y-6">
            {/* Live URL Input */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Link do Google Meet</label>
              <div className="flex gap-2">
                <Input
                  type="url"
                  value={liveUrl}
                  onChange={(e) => setLiveUrl(e.target.value)}
                  placeholder="https://meet.google.com/xxx-xxxx-xxx"
                  className="bg-[#0f1b2e] border-gray-600 text-white flex-1"
                />
                {liveUrl && (
                  <Button onClick={() => window.open(liveUrl, "_blank")} variant="outline" className="border-gray-600">
                    <ExternalLink className="w-4 h-4" />
                  </Button>
                )}
              </div>
              <p className="text-xs text-gray-500 mt-1">Cole o link completo do Google Meet</p>
            </div>

            {/* Scheduled Time Input */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Horário Programado</label>
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-gray-400" />
                <Input
                  type="time"
                  value={scheduledTime}
                  onChange={(e) => setScheduledTime(e.target.value)}
                  className="bg-[#0f1b2e] border-gray-600 text-white max-w-xs"
                />
                <span className="text-gray-400 text-sm">(Horário de Brasília)</span>
              </div>
            </div>

            {/* Status Messages */}
            {error && <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 text-red-400">{error}</div>}

            {success && (
              <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4 text-green-400">{success}</div>
            )}

            {/* Current Status */}
            <div className="bg-[#0f1b2e] border border-gray-700 rounded-lg p-4">
              <h3 className="text-sm font-medium text-gray-300 mb-2">Status Atual:</h3>
              {liveUrl ? (
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  <span className="text-green-400 font-medium">Link publicado</span>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-gray-600 rounded-full"></div>
                  <span className="text-gray-400">Nenhum link publicado</span>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4">
              <Button
                onClick={handlePublish}
                disabled={isLoading || !liveUrl}
                className="flex-1 bg-purple-600 hover:bg-purple-700 text-white"
              >
                <Save className="w-4 h-4 mr-2" />
                Publicar/Salvar
              </Button>

              <Button
                onClick={handleDelete}
                disabled={isLoading || !liveUrl}
                variant="outline"
                className="border-red-600 text-red-400 hover:bg-red-600/10 bg-transparent"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Remover Link
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
