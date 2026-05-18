"use client"

import type React from "react"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { User, Mail, Lock, DollarSign, Rocket, AlertCircle, CheckCircle, ExternalLink, X, Loader2 } from "lucide-react"
import Link from "next/link"

export default function CadastroAlavancagemPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    nomeCompleto: "",
    whatsapp: "", // Renomeado de usuarioTelegram para whatsapp
    email: "",
    senha: "",
    valorDepositado: "",
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showCredentialsError, setShowCredentialsError] = useState(false)
  const [showSuccessPopup, setShowSuccessPopup] = useState(false)
  const [showInsufficientBalance, setShowInsufficientBalance] = useState(false)
  const [showEmailNotFound, setShowEmailNotFound] = useState(false)
  const [showEmailAlreadyRegistered, setShowEmailAlreadyRegistered] = useState(false)

  const brokerUrl = "https://zyrooption.com/register"

  const valoresDeposito = ["R$ 250", "R$ 500", "R$ 1.000", "R$ 2.000", "R$ 5.000", "R$ 10.000+"]

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validate form
    if (
      !formData.nomeCompleto ||
      !formData.whatsapp ||
      !formData.email ||
      !formData.senha ||
      !formData.valorDepositado
    ) {
      alert("Por favor, preencha todos os campos obrigatórios.")
      return
    }

    setIsSubmitting(true)

    try {
      // First, check if email already exists in waitlist
      console.log("[v0] Checking if email already registered:", formData.email)
      const checkEmailResponse = await fetch("/api/check-waitlist-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: formData.email,
        }),
      })

      const checkEmailResult = await checkEmailResponse.json()

      if (checkEmailResult.exists) {
        console.log("[v0] Email already registered in waitlist")
        setShowEmailAlreadyRegistered(true)
        setIsSubmitting(false)
        return
      }

      const verifyResponse = await fetch("/api/verify-credentials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: formData.email,
          senha: formData.senha,
        }),
      })

      const verifyResult = await verifyResponse.json()

      if (!verifyResult.exists) {
        setShowEmailNotFound(true)
        setIsSubmitting(false)
        return
      }

      if (verifyResult.balance < 250) {
        setShowInsufficientBalance(true)
        setIsSubmitting(false)
        return
      }

      await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nomeCompleto: formData.nomeCompleto,
          usuarioTelegram: formData.whatsapp,
          email: formData.email,
          valorDepositado: formData.valorDepositado,
          saldo: verifyResult.balance,
        }),
      }).then((response) => {
        if (!response.ok) {
          throw new Error(`API error: ${response.status}`)
        }
        return response.json()
      })

      console.log("[v0] Waitlist form submitted successfully")
      await new Promise((resolve) => setTimeout(resolve, 1000))
      setShowSuccessPopup(true)
      // Reset form after success
      setFormData({
        nomeCompleto: "",
        whatsapp: "",
        email: "",
        senha: "",
        valorDepositado: "",
      })
    } catch (error) {
      console.error("[v0] Error submitting form:", error)
      alert("Erro ao enviar formulário. Tente novamente.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#0B0F14] text-white">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-purple-600 to-violet-500 py-4 px-4">
        <div className="max-w-4xl mx-auto flex items-center justify-center gap-2">
          <Rocket className="w-5 h-5 text-white" />
          <span className="font-semibold text-white text-center">Formulário Oficial - Alavancagem Sem Risco</span>
        </div>
      </div>

      {/* Instructions */}
      <div className="max-w-4xl mx-auto px-4 py-6">
        <p className="text-center text-white/70 mb-8">
          Leia atentamente todas as instruções abaixo antes de preencher.
        </p>

        {/* Rules Card */}
        <Card className="bg-[#0E1222] border border-white/10 rounded-2xl p-6 mb-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
              <Lock className="w-5 h-5 text-blue-400" />
            </div>
            <h2 className="text-xl font-bold text-white">REGRAS IMPORTANTES</h2>
          </div>

          <div className="space-y-4">
            <div className="flex gap-4">
              <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center flex-shrink-0">
                <span className="text-white font-bold text-sm">1</span>
              </div>
              <p className="text-white/80">
                Alavancamos o seu capital e, se houver qualquer perda, restituímos 100% do valor da sua banca.
              </p>
            </div>

            <div className="flex gap-4">
              <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center flex-shrink-0">
                <span className="text-white font-bold text-sm">2</span>
              </div>
              <p className="text-white/80">
                Realize seu cadastro na corretora Rivox e preencha os campos obrigatórios abaixo.
              </p>
            </div>

            <div className="flex gap-4">
              <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center flex-shrink-0">
                <span className="text-white font-bold text-sm">3</span>
              </div>
              <p className="text-white/80">Faça um depósito mínimo de R$ 250 para participar do projeto.</p>
            </div>

            <div className="flex gap-4">
              <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center flex-shrink-0">
                <span className="text-white font-bold text-sm">4</span>
              </div>
              <p className="text-white/80">15% do lucro da alavancagem é destinado para operador.</p>
            </div>
          </div>
        </Card>

        {/* Broker CTA Card */}
        <Card className="bg-transparent border border-purple-500/50 rounded-2xl p-6 mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center">
              <ExternalLink className="w-5 h-5 text-purple-400" />
            </div>
            <h3 className="text-lg font-bold text-white">Ainda não tem conta na RIVOX?</h3>
          </div>
          <p className="text-white/70 mb-4">Crie agora pelo link oficial:</p>
          <Button
            asChild
            className="bg-gradient-to-r from-purple-600 to-purple-700 text-white hover:from-purple-700 hover:to-purple-800 font-semibold rounded-xl h-12 w-full"
          >
            <Link href={brokerUrl} target="_blank" rel="noopener noreferrer">
              Criar Conta na RIVOX <ExternalLink className="w-4 h-4 ml-2" />
            </Link>
          </Button>
        </Card>

        {/* Form Card */}
        <Card className="bg-[#0E1222] border border-white/10 rounded-2xl p-6 mb-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
              <Rocket className="w-5 h-5 text-blue-400" />
            </div>
            <h2 className="text-xl font-bold text-white">Formulário de Alavancagem</h2>
          </div>

          {/* Important Notice */}
          <div className="bg-white/5 border border-white/10 rounded-xl p-4 mb-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-blue-400 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-semibold text-white">Importante</p>
                <p className="text-white/70 text-sm">
                  Preencha seus dados corretamente. Você pode enviar o formulário quantas vezes precisar.
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Nome Completo */}
            <div className="space-y-2">
              <Label className="flex items-center gap-2 text-white">
                <User className="w-4 h-4 text-blue-400" />
                Nome Completo <span className="text-red-400">*</span>
              </Label>
              <Input
                type="text"
                placeholder="Digite seu nome completo"
                value={formData.nomeCompleto}
                onChange={(e) => handleInputChange("nomeCompleto", e.target.value)}
                className="bg-[#1a1f2e] border-white/10 text-white placeholder:text-white/40 h-12 rounded-xl"
                required
              />
            </div>

            {/* WhatsApp */}
            <div className="space-y-2">
              <Label className="flex items-center gap-2 text-white">
                <Mail className="w-4 h-4 text-blue-400" />
                WhatsApp <span className="text-red-400">*</span>
              </Label>
              <Input
                type="text"
                placeholder="(00) 00000-0000"
                value={formData.whatsapp}
                onChange={(e) => handleInputChange("whatsapp", e.target.value)}
                className="bg-[#1a1f2e] border border-white/10 text-white placeholder:text-white/40 h-12 rounded-xl"
                required
              />
            </div>

            {/* Email (Login da conta) */}
            <div className="space-y-2">
              <Label className="flex items-center gap-2 text-white">
                <Mail className="w-4 h-4 text-blue-400" />
                Email da conta RIVOX <span className="text-red-400">*</span>
              </Label>
              <Input
                type="email"
                placeholder="Digite seu email da RIVOX"
                value={formData.email}
                onChange={(e) => handleInputChange("email", e.target.value)}
                className="bg-[#1a1f2e] border border-white/10 text-white placeholder:text-white/40 h-12 rounded-xl"
                required
              />
            </div>

            {/* Senha */}
            <div className="space-y-2">
              <Label className="flex items-center gap-2 text-white">
                <Lock className="w-4 h-4 text-blue-400" />
                Senha da conta da RIVOX <span className="text-red-400">*</span>
              </Label>
              <Input
                type="password"
                placeholder="Sua senha da RIVOX"
                value={formData.senha}
                onChange={(e) => handleInputChange("senha", e.target.value)}
                className="bg-[#1a1f2e] border border-white/10 text-white placeholder:text-white/40 h-12 rounded-xl"
                required
              />
            </div>

            {/* Valor Depositado */}
            <div className="space-y-2">
              <Label className="flex items-center gap-2 text-white">
                <DollarSign className="w-4 h-4 text-blue-400" />
                Valor Depositado <span className="text-red-400">*</span>
              </Label>
              <select
                value={formData.valorDepositado}
                onChange={(e) => handleInputChange("valorDepositado", e.target.value)}
                className="w-full bg-[#1a1f2e] border border-white/10 text-white h-12 rounded-xl px-3 outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20"
                required
              >
                <option value="" disabled className="bg-[#1a1f2e]">
                  Selecione o valor depositado
                </option>
                {valoresDeposito.map((valor) => (
                  <option key={valor} value={valor} className="bg-[#1a1f2e]">
                    {valor}
                  </option>
                ))}
              </select>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-14 rounded-xl font-semibold text-lg bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white border-0 disabled:opacity-70"
            >
              {isSubmitting ? (
                <div className="flex items-center gap-2">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Verificando...
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Rocket className="w-5 h-5" />
                  Quero ser alavancado
                </div>
              )}
            </Button>
          </form>
        </Card>

        {/* Footer Message */}
        <div className="text-center py-6 border-t border-white/10">
          <p className="text-white/60 text-sm">
            <Rocket className="w-4 h-4 inline-block mr-1 text-blue-400" />
            Em breve iremos lhe chamar dando a boa notícia da sua alavancagem, enquanto isso assista nossas aulas no app
            .
          </p>
        </div>
      </div>

      {showEmailNotFound && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <Card className="max-w-md w-full bg-[#0E1222] border border-orange-500/30 p-6 rounded-2xl relative animate-in fade-in zoom-in duration-300">
            <button
              onClick={() => setShowEmailNotFound(false)}
              className="absolute top-4 right-4 text-white/60 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-16 h-16 bg-orange-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <AlertCircle className="w-8 h-8 text-orange-400" />
            </div>

            <h3 className="text-xl font-bold text-white text-center mb-2">Email não cadastrado</h3>
            <p className="text-white/70 text-center mb-6">
              Esse email não existe na corretora Rivox. Realize o cadastro e depósito antes de realizar o cadastro na
              Alavancagem sem risco.
            </p>

            <Button
              asChild
              className="w-full h-12 rounded-xl font-medium bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white border-0"
            >
              <Link href={brokerUrl} target="_blank" rel="noopener noreferrer">
                Fazer o cadastro
              </Link>
            </Button>
          </Card>
        </div>
      )}

      {showCredentialsError && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <Card className="max-w-md w-full bg-[#0E1222] border border-red-500/30 p-6 rounded-2xl relative animate-in fade-in zoom-in duration-300">
            <button
              onClick={() => setShowCredentialsError(false)}
              className="absolute top-4 right-4 text-white/60 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <AlertCircle className="w-8 h-8 text-red-400" />
            </div>

            <h3 className="text-xl font-bold text-white text-center mb-2">Dados não conferem</h3>
            <p className="text-white/70 text-center mb-6">
              As credenciais fornecidas não conferem com nosso sistema. Por favor, verifique seu login e senha e tente
              novamente.
            </p>

            <Button
              onClick={() => setShowCredentialsError(false)}
              className="w-full h-12 rounded-xl font-medium bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white border-0"
            >
              Tentar Novamente
            </Button>
          </Card>
        </div>
      )}

      {showInsufficientBalance && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <Card className="max-w-md w-full bg-[#0E1222] border border-yellow-500/30 p-6 rounded-2xl relative animate-in fade-in zoom-in duration-300">
            <button
              onClick={() => setShowInsufficientBalance(false)}
              className="absolute top-4 right-4 text-white/60 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-16 h-16 bg-yellow-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <DollarSign className="w-8 h-8 text-yellow-400" />
            </div>

            <h3 className="text-xl font-bold text-white text-center mb-2">Saldo insuficiente</h3>
            <p className="text-white/70 text-center mb-6">
              Seu saldo é inferior a R$ 250. Faça um depósito no mínimo de R$ 250 para participar da alavancagem.
            </p>

            <Button
              onClick={() => setShowInsufficientBalance(false)}
              className="w-full h-12 rounded-xl font-medium bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white border-0"
            >
              Entendi
            </Button>
          </Card>
        </div>
      )}

      {showEmailAlreadyRegistered && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <Card className="max-w-md w-full bg-[#0E1222] border border-purple-500/30 p-6 rounded-2xl relative animate-in fade-in zoom-in duration-300">
            <button
              onClick={() => setShowEmailAlreadyRegistered(false)}
              className="absolute top-4 right-4 text-white/60 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-16 h-16 bg-purple-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-8 h-8 text-purple-400" />
            </div>

            <h3 className="text-xl font-bold text-white text-center mb-2">Email já registrado</h3>
            <p className="text-white/70 text-center mb-6">
              Este email já foi registrado em nossa lista de espera. Você só pode preencher o formulário uma vez. Em breve entraremos em contato!
            </p>

            <Button
              onClick={() => setShowEmailAlreadyRegistered(false)}
              className="w-full h-12 rounded-xl font-medium bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white border-0"
            >
              Entendido
            </Button>
          </Card>
        </div>
      )}

      {showSuccessPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <Card className="max-w-lg w-full bg-[#1a2332] border border-gray-700 p-8 rounded-2xl relative animate-in fade-in zoom-in duration-300">
            <div className="w-20 h-20 bg-gradient-to-br from-purple-600 to-purple-700 rounded-full flex items-center justify-center mx-auto mb-6 animate-bounce shadow-lg shadow-purple-500/50">
              <CheckCircle className="w-10 h-10 text-white" />
            </div>

            <div className="text-center mb-8">
              <h3 className="text-3xl font-bold text-white mb-4">🎉 Parabéns!</h3>
              <p className="text-gray-300 text-lg leading-relaxed mb-4">Você acaba de entrar na lista de espera.</p>
              <p className="text-gray-400 mb-4">
                Assim que chegar a sua vez, entraremos em contato com você pelo WhatsApp.{" "}
              </p>
              <p className="text-gray-400 mb-4">
                Enquanto isso, você pode utilizar o aplicativo de forma{" "}
                <strong className="text-white">100% gratuita</strong>.
              </p>
              <p className="text-gray-300 font-semibold">Use com sabedoria e vamos pra cima! 🚀🔥</p>
            </div>

            <Button
              onClick={() => router.push("/sinais")}
              className="w-full h-14 rounded-xl font-semibold text-lg bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white border-0 shadow-lg shadow-purple-500/30"
            >
              <Rocket className="w-5 h-5 mr-2" />
              Gerar sinais grátis
            </Button>
          </Card>
        </div>
      )}
    </div>
  )
}
