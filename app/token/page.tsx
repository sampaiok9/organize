"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Lock, Mail, AlertCircle, ShieldCheck } from "lucide-react"
import { saveTokenData, initTokenRefresh } from "@/lib/tokenRefresh"

export default function InvestmentLanding() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [isValidating, setIsValidating] = useState(false)
  const [showPopup, setShowPopup] = useState(false)
  const router = useRouter()

  const handleValidateToken = async () => {
    if (!email.trim() || !password.trim()) {
      setShowPopup(true)
      return
    }

    setIsValidating(true)
    console.log("[v0] Starting login with email:", email)

    try {
      const apiUrl = "/api/auth/login"
      console.log("[v0] Making request to login API:", apiUrl)

      const response = await fetch(apiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim(),
          password: password.trim(),
        }),
      })

      console.log("[v0] Response status:", response.status)
      console.log("[v0] Response ok:", response.ok)

      if (response.ok) {
        const result = await response.json()
        console.log("[v0] Login successful, token received")

        // Use the new saveTokenData function that also schedules auto-refresh
        saveTokenData(result.access_token, result.refresh_token, result.expires_in || 3600)
        localStorage.setItem("mybroker_user_id", result.user.uuid)
        localStorage.setItem("mybroker_email", email.trim().toLowerCase())
        console.log("[v0] Tokens saved with expiry tracking")

        router.push("/area-de-membros")
      } else {
        const errorData = await response.json().catch(() => ({ error: "Unknown error" }))
        console.log("[v0] API error response:", errorData)

        // Handle rate limit (429) with friendly message
        if (response.status === 429) {
          const retryAfter = errorData.retry_after || 300
          const minutes = Math.ceil(retryAfter / 60)
          alert(`Muitas tentativas de login.\n\nPor segurança, aguarde ${minutes} minutos antes de tentar novamente.`)
          return
        }

        let errorMessage = errorData.error || "Verifique suas credenciais e tente novamente."
        if (errorData.attempts_remaining !== undefined) {
          errorMessage += `\n\nTentativas restantes: ${errorData.attempts_remaining}`
        }
        alert(`Login inválido.\n\n${errorMessage}`)
      }
    } catch (error) {
      console.error("[v0] Error during login:", error)
      console.log("[v0] Error type:", error.constructor.name)
      console.log("[v0] Error message:", error.message)

      if (error.message.includes("Failed to fetch")) {
        alert("Erro de conexão. Verifique sua internet e tente novamente.")
      } else if (error.message.includes("NetworkError")) {
        alert("Erro de rede. Verifique sua conexão com a internet.")
      } else {
        alert(`Erro ao fazer login: ${error.message}`)
      }
    } finally {
      setIsValidating(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-8 relative overflow-hidden bg-slate-950">
      {/* Fundo Espacial Animado */}
      <div className="absolute inset-0">
        {/* Gradiente cósmico base */}
        <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950"></div>
        
        {/* Orbes flutuantes */}
        <div className="absolute top-1/4 -left-32 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
        <div className="absolute top-1/2 left-1/2 w-80 h-80 bg-cyan-600/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
        
        {/* Estrelas animadas */}
        <div className="absolute inset-0 overflow-hidden">
          {[...Array(30)].map((_, i) => (
            <div
              key={i}
              className="absolute bg-white rounded-full opacity-60 animate-pulse"
              style={{
                width: Math.random() * 3 + 1 + 'px',
                height: Math.random() * 3 + 1 + 'px',
                left: Math.random() * 100 + '%',
                top: Math.random() * 100 + '%',
                animationDelay: Math.random() * 3 + 's',
                animationDuration: 3 + Math.random() * 2 + 's'
              }}
            />
          ))}
        </div>
      </div>

      {/* Card com Glassmorphism */}
      <div className="relative z-10 w-full max-w-md">
        <div className="bg-white/8 backdrop-blur-3xl rounded-3xl shadow-2xl border border-white/15 p-8 md:p-10 hover:bg-white/10 transition-all duration-300">
          <div className="flex justify-center mb-8">
            <img src="/logo-apollo.png" alt="Apollo" className="h-12 md:h-14 w-auto drop-shadow-lg" />
          </div>

          <div className="text-center mb-8">
            <h1 className="text-2xl md:text-3xl font-bold text-white mb-3">Bem-vindo </h1>
            <p className="text-gray-300 text-sm md:text-base">Acesse sua conta com inteligência artificial</p>
          </div>

          <div className="bg-gradient-to-r from-purple-500/15 to-blue-500/15 border border-purple-400/30 rounded-xl p-4 mb-6 flex items-start gap-3 backdrop-blur-sm">
            <ShieldCheck className="w-5 h-5 text-purple-300 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-purple-200 text-sm font-medium mb-1">Credenciais da Corretora</p>
              <p className="text-gray-300 text-xs leading-relaxed">
                Use o mesmo email e senha que você utiliza para acessar sua conta na corretora ZyroOption.
              </p>
            </div>
          </div>

          <div className="space-y-4 mb-6">
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email da corretora"
                className="w-full pl-12 pr-4 py-3.5 bg-white/8 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-purple-400 focus:bg-white/15 transition-all duration-200 backdrop-blur-sm"
                disabled={isValidating}
              />
            </div>

            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Senha da corretora"
                className="w-full pl-12 pr-4 py-3.5 bg-white/8 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-purple-400 focus:bg-white/15 transition-all duration-200 backdrop-blur-sm"
                disabled={isValidating}
                onKeyPress={(e) => {
                  if (e.key === "Enter") {
                    handleValidateToken()
                  }
                }}
              />
            </div>
          </div>

          <button
            onClick={handleValidateToken}
            disabled={isValidating}
            className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold py-3.5 rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-purple-500/30 hover:shadow-purple-500/50"
          >
            {isValidating ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                    fill="none"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                Entrando...
              </span>
            ) : (
              "Entrar na Plataforma"
            )}
          </button>

          <div className="mt-6 flex items-center justify-center gap-2 text-gray-400 text-xs">
            <Lock className="w-3.5 h-3.5" />
            <span>Conexão segura e criptografada</span>
          </div>
        </div>

        <p className="text-center text-gray-400 text-sm mt-6">
          Não tem uma conta?{" "}
          <a
            href="https://zyrooption.com/register"
            target="_blank"
            rel="noopener noreferrer"
            className="text-purple-400 hover:text-purple-300 font-medium transition-colors"
          >
            Criar conta na corretora
          </a>
        </p>
      </div>

      {showPopup && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 px-4 animate-fadeIn">
          <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8 rounded-2xl max-w-md w-full border border-red-500/30 shadow-2xl animate-slideUp backdrop-blur-xl">
            <div className="text-center">
              <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertCircle className="w-8 h-8 text-red-400" />
              </div>
              <h3 className="text-white text-xl font-bold mb-3">Credenciais Necessárias</h3>
              <p className="text-gray-300 mb-6 leading-relaxed text-sm">
                Por favor, insira seu email e senha da corretora Rivox para continuar.
                <br />
                <br />
                <span className="text-purple-400 font-semibold">💡 Importante:</span> Use as mesmas credenciais que você
                usa para acessar sua conta na corretora.
              </p>
              <button
                onClick={() => setShowPopup(false)}
                className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold py-3 rounded-xl transition-all duration-200"
              >
                Entendi
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideUp {
          from { 
            opacity: 0;
            transform: translateY(30px) scale(0.95);
          }
          to { 
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out;
        }
        .animate-slideUp {
          animation: slideUp 0.3s ease-out;
        }
      `}</style>
    </div>
  )
}
