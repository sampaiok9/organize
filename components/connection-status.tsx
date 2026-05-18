"use client"

import { useState, useEffect } from "react"
import { CheckCircle, AlertCircle, Loader2 } from "lucide-react"
import { useRouter } from "next/navigation"

interface ConnectionStatusProps {
  className?: string
}

export default function ConnectionStatus({ className = "" }: ConnectionStatusProps) {
  const [status, setStatus] = useState<"disconnected" | "connecting" | "connected" | "error">("disconnected")
  const [lastCheck, setLastCheck] = useState<Date | null>(null)
  const router = useRouter()

  useEffect(() => {
    const checkConnection = async () => {
      const token = localStorage.getItem("mybroker_token")

      if (!token) {
        setStatus("disconnected")
        return
      }

      setStatus("connecting")

      try {
        const response = await fetch("/api/validate-token", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token }),
        })

        if (response.ok) {
          setStatus("connected")
          setLastCheck(new Date())
        } else {
          setStatus("error")
          if (response.status === 401 || response.status === 403) {
            localStorage.removeItem("mybroker_token")
            localStorage.removeItem("mybroker_refresh_token")
            localStorage.removeItem("mybroker_user_id")
            router.push("/token")
          }
        }
      } catch (error) {
        setStatus("error")
      }
    }

    checkConnection()

    const interval = setInterval(checkConnection, 30000)

    return () => clearInterval(interval)
  }, [router])

  const getStatusDisplay = () => {
    switch (status) {
      case "connected":
        return {
          icon: <CheckCircle className="w-4 h-4 text-green-400" />,
          text: "Conta Conectada",
          color: "text-green-400",
          bgColor: "bg-green-400/10 border-green-400/30",
        }
      case "connecting":
        return {
          icon: <Loader2 className="w-4 h-4 text-blue-200 animate-spin" />,
          text: "Conectando...",
          color: "text-blue-200", // Changed to text-blue-200 for much better contrast
          bgColor: "bg-blue-400/10 border-blue-400/30",
        }
      case "error":
        return {
          icon: <AlertCircle className="w-4 h-4 text-red-400" />,
          text: "Erro na Conexão",
          color: "text-red-400",
          bgColor: "bg-red-400/10 border-red-400/30",
        }
      default:
        return {
          icon: <AlertCircle className="w-4 h-4 text-gray-400" />,
          text: "Desconectado",
          color: "text-gray-400",
          bgColor: "bg-gray-400/10 border-gray-400/30",
        }
    }
  }

  const statusDisplay = getStatusDisplay()

  return (
    <div className={`flex items-center gap-2 px-3 py-2 rounded-lg border ${statusDisplay.bgColor} ${className}`}>
      {statusDisplay.icon}
      <span className={`text-sm font-medium ${statusDisplay.color}`}>{statusDisplay.text}</span>
    </div>
  )
}
