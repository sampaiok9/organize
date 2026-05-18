"use client"

import { useState, useEffect, useCallback } from "react"
import { X, Copy, Check, Loader2, QrCode, Clock, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { toast } from "sonner"
import QRCode from "react-qr-code"

interface PixPaymentModalProps {
  isOpen: boolean
  onClose: () => void
  productId: string
  productName: string
  productPrice: number
  onPaymentSuccess?: () => void
}

type PaymentStep = "form" | "qrcode" | "checking" | "success" | "error"

export function PixPaymentModal({
  isOpen,
  onClose,
  productId,
  productName,
  productPrice,
  onPaymentSuccess,
}: PixPaymentModalProps) {
  const [step, setStep] = useState<PaymentStep>("form")
  const [customerName, setCustomerName] = useState("")
  const [customerEmail, setCustomerEmail] = useState("")
  const [customerCpf, setCustomerCpf] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [qrCodeData, setQrCodeData] = useState<string | null>(null)
  const [txId, setTxId] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [timeLeft, setTimeLeft] = useState(3600) // 1 hour
  const [errorMessage, setErrorMessage] = useState("")

  // Format CPF
  const formatCpf = (value: string) => {
    const numbers = value.replace(/\D/g, "")
    if (numbers.length <= 3) return numbers
    if (numbers.length <= 6) return `${numbers.slice(0, 3)}.${numbers.slice(3)}`
    if (numbers.length <= 9) return `${numbers.slice(0, 3)}.${numbers.slice(3, 6)}.${numbers.slice(6)}`
    return `${numbers.slice(0, 3)}.${numbers.slice(3, 6)}.${numbers.slice(6, 9)}-${numbers.slice(9, 11)}`
  }

  // Generate PIX QR Code
  const handleGeneratePix = async () => {
    if (!customerName.trim() || !customerEmail.trim()) {
      toast.error("Preencha seu nome e email")
      return
    }

    setIsLoading(true)
    try {
      const response = await fetch("/api/payments/pix/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          customerName: customerName.trim(),
          customerEmail: customerEmail.trim(),
          customerCpf: customerCpf.replace(/\D/g, ""),
        }),
      })

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Erro ao gerar PIX")
      }

      setQrCodeData(data.qrCode)
      setTxId(data.txId)
      setStep("qrcode")
      setTimeLeft(3600)
    } catch (error) {
      console.error("Error generating PIX:", error)
      setErrorMessage(error instanceof Error ? error.message : "Erro ao gerar PIX")
      setStep("error")
    } finally {
      setIsLoading(false)
    }
  }

  // Check payment status
  const checkPaymentStatus = useCallback(async () => {
    if (!txId) return

    try {
      const response = await fetch(`/api/payments/pix/status?txId=${txId}`)
      const data = await response.json()

      if (data.status === "paid") {
        setStep("success")
        toast.success("Pagamento confirmado!")
        onPaymentSuccess?.()
      } else if (data.status === "expired") {
        setErrorMessage("O QR Code expirou. Gere um novo.")
        setStep("error")
      }
    } catch (error) {
      console.error("Error checking status:", error)
    }
  }, [txId, onPaymentSuccess])

  // Poll for payment status
  useEffect(() => {
    if (step !== "qrcode" || !txId) return

    const interval = setInterval(checkPaymentStatus, 5000) // Check every 5 seconds
    return () => clearInterval(interval)
  }, [step, txId, checkPaymentStatus])

  // Countdown timer
  useEffect(() => {
    if (step !== "qrcode") return

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setErrorMessage("O QR Code expirou. Gere um novo.")
          setStep("error")
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(interval)
  }, [step])

  // Copy PIX code
  const handleCopy = async () => {
    if (!qrCodeData) return

    try {
      await navigator.clipboard.writeText(qrCodeData)
      setCopied(true)
      toast.success("Código PIX copiado!")
      setTimeout(() => setCopied(false), 3000)
    } catch {
      toast.error("Erro ao copiar")
    }
  }

  // Format time
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  // Reset and close
  const handleClose = () => {
    setStep("form")
    setCustomerName("")
    setCustomerEmail("")
    setCustomerCpf("")
    setQrCodeData(null)
    setTxId(null)
    setErrorMessage("")
    onClose()
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gradient-to-br from-[#0f1b2e] to-[#1a2332] rounded-2xl max-w-md w-full border border-purple-500/30 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-r from-green-500 to-emerald-600 flex items-center justify-center">
              <QrCode className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-white">Pagamento PIX</h3>
              <p className="text-sm text-gray-400">{productName}</p>
            </div>
          </div>
          <button onClick={handleClose} className="p-2 hover:bg-white/10 rounded-lg transition-colors">
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5">
          {/* Form Step */}
          {step === "form" && (
            <div className="space-y-4">
              <div className="text-center mb-6">
                <p className="text-3xl font-bold text-green-400">R$ {productPrice.toFixed(2).replace(".", ",")}</p>
                <p className="text-sm text-gray-400 mt-1">Pagamento único via PIX</p>
              </div>

              <div>
                <label className="block text-sm text-gray-300 mb-1">Nome Completo *</label>
                <Input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Seu nome completo"
                  className="bg-[#001433] border-purple-500/30 text-white"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-300 mb-1">Email *</label>
                <Input
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="seu@email.com"
                  className="bg-[#001433] border-purple-500/30 text-white"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-300 mb-1">CPF (opcional)</label>
                <Input
                  type="text"
                  value={customerCpf}
                  onChange={(e) => setCustomerCpf(formatCpf(e.target.value))}
                  placeholder="000.000.000-00"
                  maxLength={14}
                  className="bg-[#001433] border-purple-500/30 text-white"
                />
              </div>

              <Button
                onClick={handleGeneratePix}
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-semibold py-3"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Gerando PIX...
                  </>
                ) : (
                  "Gerar QR Code PIX"
                )}
              </Button>
            </div>
          )}

          {/* QR Code Step */}
          {step === "qrcode" && qrCodeData && (
            <div className="space-y-4">
              <div className="text-center">
                <div className="flex items-center justify-center gap-2 text-yellow-400 mb-2">
                  <Clock className="w-4 h-4" />
                  <span className="text-sm">Expira em {formatTime(timeLeft)}</span>
                </div>
                <p className="text-3xl font-bold text-green-400">R$ {productPrice.toFixed(2).replace(".", ",")}</p>
              </div>

              {/* QR Code */}
              <div className="bg-white p-4 rounded-xl mx-auto w-fit">
                <QRCode value={qrCodeData} size={200} />
              </div>

              {/* Copy Button */}
              <div className="space-y-2">
                <p className="text-sm text-gray-400 text-center">Ou copie o código PIX:</p>
                <div className="flex gap-2">
                  <Input
                    type="text"
                    value={qrCodeData.substring(0, 40) + "..."}
                    readOnly
                    className="bg-[#001433] border-purple-500/30 text-white text-xs"
                  />
                  <Button
                    onClick={handleCopy}
                    variant="outline"
                    className="border-purple-500/30 hover:bg-purple-500/20 bg-transparent"
                  >
                    {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                  </Button>
                </div>
              </div>

              {/* Instructions */}
              <div className="bg-[#001433] rounded-lg p-3 text-sm text-gray-300 space-y-2">
                <p className="font-semibold text-white">Como pagar:</p>
                <ol className="list-decimal pl-4 space-y-1">
                  <li>Abra o app do seu banco</li>
                  <li>Escolha pagar via PIX com QR Code</li>
                  <li>Escaneie o código ou cole a chave</li>
                  <li>Confirme o pagamento</li>
                </ol>
              </div>

              {/* Status */}
              <div className="flex items-center justify-center gap-2 text-gray-400">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span className="text-sm">Aguardando pagamento...</span>
              </div>
            </div>
          )}

          {/* Success Step */}
          {step === "success" && (
            <div className="text-center py-6">
              <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <Check className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-green-400 mb-2">Pagamento Confirmado!</h3>
              <p className="text-gray-300 mb-6">Seu acesso ao {productName} foi ativado com sucesso.</p>
              <Button
                onClick={handleClose}
                className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white"
              >
                Fechar
              </Button>
            </div>
          )}

          {/* Error Step */}
          {step === "error" && (
            <div className="text-center py-6">
              <div className="w-16 h-16 bg-gradient-to-r from-red-500 to-orange-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertCircle className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-red-400 mb-2">Erro</h3>
              <p className="text-gray-300 mb-6">{errorMessage}</p>
              <div className="flex gap-3">
                <Button onClick={() => setStep("form")} variant="outline" className="flex-1 border-purple-500/30">
                  Tentar Novamente
                </Button>
                <Button onClick={handleClose} className="flex-1 bg-gray-600 hover:bg-gray-700">
                  Fechar
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
