"use client"

import { CheckCircle2 } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"

export default function ObrigadoPage() {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  return (
    <main className="min-h-screen bg-gradient-to-br from-[#000814] via-[#001d3d] to-[#003566] text-white flex items-center justify-center p-4">
      <div
        className={`max-w-2xl w-full transition-all duration-1000 ${
          mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
        }`}
      >
        {/* Success Icon */}
        <div className="flex justify-center mb-6">
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-blue-600 rounded-full blur-2xl opacity-50 animate-pulse" />
            <CheckCircle2 className="w-20 h-20 text-green-400 relative z-10 animate-bounce" />
          </div>
        </div>

        {/* Main Title */}
        <h1 className="sm:text-4xl md:text-5xl font-bold text-center mb-6 bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent text-2xl">
          Parabéns pela sua compra!
        </h1>

        {/* Content Card */}
        <div className="rounded-2xl border border-[#2a2f44] bg-[#0b1426]/80 backdrop-blur-sm p-6 sm:p-8 space-y-6 mb-8">
          <div className="flex flex-col items-center gap-3 p-4 rounded-xl bg-gradient-to-r from-green-500/10 to-emerald-500/10 border border-green-500/20">
            <CheckCircle2 className="w-8 h-8 text-green-400" />
            <h2 className="font-semibold text-green-400 text-lg text-center">
              Safety Pro ativado com sucesso em sua conta.
            </h2>
          </div>

          {/* Explanation Text */}
          <div className="space-y-4 text-gray-200">
            <p className="leading-relaxed text-center">
              Não é necessário realizar nenhuma configuração adicional, após a assinatura, a camada de proteção já é
              aplicada automaticamente.
            </p>
          </div>
        </div>

        {/* Pulsing CTA Button */}
        <div className="flex justify-center">
          <Link
            href="https://axecash.vercel.app/"
            className="group relative inline-flex items-center justify-center px-8 sm:px-12 py-4 sm:py-5 text-base sm:text-lg font-bold text-white rounded-xl overflow-hidden transition-all duration-300 hover:scale-105 bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 animate-pulse hover:animate-none"
          >
            <span className="relative z-10 flex items-center gap-3">
              CLIQUE PARA OPERAR
              <span className="text-2xl group-hover:translate-x-1 transition-transform">→</span>
            </span>
          </Link>
        </div>

        {/* Footer Note */}
        <p className="text-center text-sm mt-8 text-border">Sua proteção está ativa. Boas operações!</p>
      </div>
    </main>
  )
}
