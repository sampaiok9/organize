'use client';

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react'

interface AssetRestrictionsProps {
  email: string
  onClose: () => void
}

export function AssetRestrictionPanel({ email, onClose }: AssetRestrictionsProps) {
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const [restrictions, setRestrictions] = useState({
    otc_enabled: true,
    forex_enabled: false,
    crypto_enabled: false,
  })

  // Carregar restrições atuais
  const loadRestrictions = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch(`/api/admin/user-restrictions/${encodeURIComponent(email)}`)
      if (response.ok) {
        const data = await response.json()
        setRestrictions({
          otc_enabled: data.otc_enabled ?? true,
          forex_enabled: data.forex_enabled ?? false,
          crypto_enabled: data.crypto_enabled ?? false,
        })
      } else {
        setError('Usuário não encontrado')
      }
    } catch (err) {
      setError('Erro ao carregar restrições')
      console.error('[v0] Error loading restrictions:', err)
    } finally {
      setLoading(false)
    }
  }

  // Salvar restrições
  const handleSave = async () => {
    setSaving(true)
    setError(null)
    setSuccess(false)
    try {
      const response = await fetch(`/api/admin/user-restrictions/${encodeURIComponent(email)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(restrictions),
      })

      if (response.ok) {
        setSuccess(true)
        setTimeout(() => {
          onClose()
        }, 1500)
      } else {
        setError('Erro ao salvar restrições')
      }
    } catch (err) {
      setError('Erro ao salvar restrições')
      console.error('[v0] Error saving restrictions:', err)
    } finally {
      setSaving(false)
    }
  }

  // Carrega as restrições quando o componente monta
  useState(() => {
    loadRestrictions()
  })

  return (
    <Card className="p-6 bg-slate-900 border-slate-700">
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-semibold text-white mb-4">Restrições de Ativos</h3>
          <p className="text-sm text-slate-400 mb-4">Email: {email}</p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-5 h-5 animate-spin text-blue-500" />
            <span className="ml-2 text-slate-300">Carregando...</span>
          </div>
        ) : (
          <>
            <div className="space-y-4 bg-slate-800 p-4 rounded-lg border border-slate-700">
              {/* OTC */}
              <div className="flex items-center space-x-3">
                <Checkbox
                  id="otc"
                  checked={restrictions.otc_enabled}
                  onCheckedChange={(checked) =>
                    setRestrictions({ ...restrictions, otc_enabled: checked as boolean })
                  }
                  disabled={saving}
                  className="border-slate-600"
                />
                <Label
                  htmlFor="otc"
                  className="flex flex-col cursor-pointer flex-1"
                >
                  <span className="text-white font-medium">OTC</span>
                  <span className="text-xs text-slate-400">
                    Bitcoin, Ethereum, Cardano, Tron (Ativos OTC)
                  </span>
                </Label>
              </div>

              {/* Forex */}
              <div className="flex items-center space-x-3">
                <Checkbox
                  id="forex"
                  checked={restrictions.forex_enabled}
                  onCheckedChange={(checked) =>
                    setRestrictions({ ...restrictions, forex_enabled: checked as boolean })
                  }
                  disabled={saving}
                  className="border-slate-600"
                />
                <Label
                  htmlFor="forex"
                  className="flex flex-col cursor-pointer flex-1"
                >
                  <span className="text-white font-medium">Forex</span>
                  <span className="text-xs text-slate-400">
                    BTCUSD, ETHUSD, XRPUSD (Mercado Aberto)
                  </span>
                </Label>
              </div>

              {/* Crypto */}
              <div className="flex items-center space-x-3">
                <Checkbox
                  id="crypto"
                  checked={restrictions.crypto_enabled}
                  onCheckedChange={(checked) =>
                    setRestrictions({ ...restrictions, crypto_enabled: checked as boolean })
                  }
                  disabled={saving}
                  className="border-slate-600"
                />
                <Label
                  htmlFor="crypto"
                  className="flex flex-col cursor-pointer flex-1"
                >
                  <span className="text-white font-medium">Cripto</span>
                  <span className="text-xs text-slate-400">
                    Criptomoedas e tokens
                  </span>
                </Label>
              </div>
            </div>

            {/* Aviso padrão */}
            <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
              <p className="text-sm text-blue-300">
                <strong>Padrão:</strong> OTC habilitado, Forex e Cripto desabilitados
              </p>
            </div>

            {/* Erro */}
            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-300">{error}</p>
              </div>
            )}

            {/* Sucesso */}
            {success && (
              <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-green-300">Restrições salvas com sucesso!</p>
              </div>
            )}

            {/* Botões */}
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={onClose}
                disabled={saving}
                className="flex-1 border-slate-600 text-slate-300 hover:bg-slate-800 bg-transparent"
              >
                Fechar
              </Button>
              <Button
                onClick={handleSave}
                disabled={saving}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Salvando...
                  </>
                ) : (
                  'Salvar Restrições'
                )}
              </Button>
            </div>
          </>
        )}
      </div>
    </Card>
  )
}
