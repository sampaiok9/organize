"use client"

import { Shield, CheckCircle, Sparkles } from "lucide-react"
import { useState, useEffect } from "react"

interface SafetyProCardProps {
  userEmail?: string
}

export function SafetyProActiveCard({ userEmail }: SafetyProCardProps) {
  const [hasSafetyPro, setHasSafetyPro] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const checkSafetyProStatus = async () => {
      try {
        // Tentar múltiplas fontes para o email
        const email = userEmail || 
          localStorage.getItem("user_email") || 
          localStorage.getItem("userEmail") ||
          document.cookie.split('; ').find(row => row.startsWith('user_email='))?.split('=')[1]
        
        if (!email) {
          console.log("[v0] Safety Pro - No email found in any source")
          setHasSafetyPro(false)
          setLoading(false)
          return
        }
        
        const response = await fetch(`/api/user/safety-pro?email=${encodeURIComponent(email)}`)
        const data = await response.json()
        
        console.log("[v0] Safety Pro Status:", data)
        setHasSafetyPro(data.hasSafetyPro === true)
      } catch (error) {
        console.error("[v0] Error checking Safety Pro:", error)
        setHasSafetyPro(false)
      } finally {
        setLoading(false)
      }
    }

    checkSafetyProStatus()
  }, [userEmail])

  if (loading) {
    return <div className="animate-pulse bg-gray-800 rounded-2xl h-48" />
  }

  if (!hasSafetyPro) {
    return null
  }

  return (
    <div className="relative overflow-hidden rounded-2xl border border-green-500/30 bg-gradient-to-br from-green-900/20 to-emerald-900/20 p-6">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/10 rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-0 w-24 h-24 bg-emerald-500/10 rounded-full blur-2xl" />

      <div className="relative z-10">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-14 h-14 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg shadow-green-500/20">
            <Shield className="w-7 h-7 text-white" />
          </div>

          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-bold text-white">Safety Pro</h3>
              <span className="flex items-center gap-1 text-xs bg-green-500/20 text-green-400 px-2 py-1 rounded-full border border-green-500/30">
                <CheckCircle className="w-3 h-3" />
                Ativo
              </span>
            </div>
            <p className="text-green-400 text-sm mt-1">Proteção ativada em sua conta</p>
          </div>
        </div>

        <div className="bg-green-950/50 rounded-xl p-4 border border-green-500/20">
          <div className="flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-green-400 mt-0.5 shrink-0" />
            <div>
              <p className="text-white font-medium text-sm mb-1">Você está protegido!</p>
              <p className="text-gray-300 text-sm leading-relaxed">
                O Safety Pro está monitorando suas operações e aplicando proteção estratégica para minimizar riscos e
                otimizar suas entradas automaticamente.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-3">
          <div className="bg-[#0f1b2e]/50 rounded-lg p-3 text-center border border-green-500/10">
            <div className="text-green-400 text-lg font-bold">99%</div>
            <div className="text-gray-400 text-xs">Proteção</div>
          </div>
          <div className="bg-[#0f1b2e]/50 rounded-lg p-3 text-center border border-green-500/10">
            <div className="text-green-400 text-lg font-bold">24/7</div>
            <div className="text-gray-400 text-xs">Monitoramento</div>
          </div>
          <div className="bg-[#0f1b2e]/50 rounded-lg p-3 text-center border border-green-500/10">
            <div className="text-green-400 text-lg font-bold">∞</div>
            <div className="text-gray-400 text-xs">Vitalício</div>
          </div>
        </div>
      </div>
    </div>
  )
}
