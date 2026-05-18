"use client"

import { AlertTriangle } from "lucide-react"
import { Button } from "@/components/ui/button"

interface InsufficientBalanceModalProps {
  isOpen: boolean
  onClose: () => void
  onDeposit: () => void
}

export function InsufficientBalanceModal({ isOpen, onClose, onDeposit }: InsufficientBalanceModalProps) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-[#1a2332] rounded-lg p-6 max-w-sm w-full border border-gray-600">
        <div className="flex flex-col items-center text-center space-y-4">
          {/* Warning Icon */}
          <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center">
            <AlertTriangle className="w-8 h-8 text-red-500" />
          </div>

          {/* Title */}
          <h2 className="text-xl font-semibold text-white">Saldo Insuficiente</h2>

          {/* Message */}
          <p className="text-gray-300 text-sm leading-relaxed">
            Você não tem saldo suficiente para operar. Faça um depósito para continuar.
          </p>

          {/* Buttons */}
          <div className="w-full space-y-3 pt-2">
            <Button onClick={onDeposit} className="w-full bg-green-600 hover:bg-green-700 text-white font-medium py-3">
              🔒 Fazer Depósito
            </Button>

            <Button
              onClick={onClose}
              variant="ghost"
              className="w-full text-gray-400 hover:text-white hover:bg-gray-700/50"
            >
              Fechar
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
