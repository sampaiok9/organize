'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Shield, Save, AlertCircle, CheckCircle } from 'lucide-react'
import { useState as useStateHook } from 'react'

export function AdminAssetRestrictions() {
  const [email, setEmail] = useState('')
  const [otc_enabled, setOtcEnabled] = useState(true)
  const [forex_enabled, setForexEnabled] = useState(false)
  const [crypto_enabled, setCryptoEnabled] = useState(false)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleLoadUser = async () => {
    if (!email) return

    setLoading(true)
    try {
      const response = await fetch(
        `/api/admin/user-restrictions/${encodeURIComponent(email)}`
      )
      const data = await response.json()
      setOtcEnabled(data.otc_enabled ?? true)
      setForexEnabled(data.forex_enabled ?? false)
      setCryptoEnabled(data.crypto_enabled ?? false)
      setError(null)
      console.log('[v0] User restrictions loaded:', data)
    } catch (err) {
      console.error('[v0] Error loading user:', err)
      setError('Erro ao carregar usuário')
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    if (!email) {
      setError('E-mail é obrigatório')
      return
    }

    setLoading(true)
    setError(null)
    setSuccess(false)

    try {
      const response = await fetch(
        `/api/admin/user-restrictions/${encodeURIComponent(email)}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            'x-admin-email': 'admin@system',
          },
          body: JSON.stringify({
            otc_enabled,
            forex_enabled,
            crypto_enabled,
          }),
        }
      )

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Erro ao salvar')
      }

      setSuccess(true)
      console.log('[v0] Restrictions saved successfully')
      setTimeout(() => setSuccess(false), 3000)
    } catch (err) {
      console.error('[v0] Error saving restrictions:', err)
      setError(err instanceof Error ? err.message : 'Erro ao salvar')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="bg-[#0f1b2e] border-gray-700">
      <CardHeader className="pt-6">
        <div className="flex items-center gap-3">
          <Shield className="w-5 h-5 text-blue-400" />
          <div>
            <CardTitle className="text-white">Restringir Ativos por Usuário</CardTitle>
            <CardDescription className="text-gray-400">
              Configure quais tipos de ativos cada usuário pode acessar
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Email input */}
        <div className="space-y-2">
          <Label htmlFor="email" className="text-white">
            E-mail do Usuário
          </Label>
          <div className="flex gap-2">
            <Input
              id="email"
              type="email"
              placeholder="usuario@exemplo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="bg-[#1a2942] border-gray-600 text-white placeholder:text-gray-500 flex-1"
            />
            <Button
              onClick={handleLoadUser}
              disabled={!email || loading}
              variant="outline"
              className="border-gray-600 bg-transparent"
            >
              Carregar
            </Button>
          </div>
        </div>

        {/* Restrictions checkboxes */}
        <div className="space-y-4 pt-4 border-t border-gray-700">
          <div className="flex items-center space-x-3">
            <Checkbox
              id="otc"
              checked={otc_enabled}
              onCheckedChange={(checked) => setOtcEnabled(checked as boolean)}
              className="border-gray-600"
            />
            <Label htmlFor="otc" className="text-white cursor-pointer">
              OTC Habilitado
            </Label>
          </div>

          <div className="flex items-center space-x-3">
            <Checkbox
              id="forex"
              checked={forex_enabled}
              onCheckedChange={(checked) => setForexEnabled(checked as boolean)}
              className="border-gray-600"
            />
            <Label htmlFor="forex" className="text-white cursor-pointer">
              Forex Habilitado
            </Label>
          </div>

          <div className="flex items-center space-x-3">
            <Checkbox
              id="crypto"
              checked={crypto_enabled}
              onCheckedChange={(checked) => setCryptoEnabled(checked as boolean)}
              className="border-gray-600"
            />
            <Label htmlFor="crypto" className="text-white cursor-pointer">
              Cripto Habilitado
            </Label>
          </div>
        </div>

        {/* Messages */}
        {error && (
          <Alert className="bg-red-500/10 border-red-500/30">
            <AlertCircle className="w-4 h-4 text-red-400" />
            <AlertDescription className="text-red-300">{error}</AlertDescription>
          </Alert>
        )}

        {success && (
          <Alert className="bg-green-500/10 border-green-500/30">
            <CheckCircle className="w-4 h-4 text-green-400" />
            <AlertDescription className="text-green-300">
              Restrições salvas com sucesso!
            </AlertDescription>
          </Alert>
        )}

        {/* Save button */}
        <Button
          onClick={handleSave}
          disabled={!email || loading}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white"
        >
          <Save className="w-4 h-4 mr-2" />
          {loading ? 'Salvando...' : 'Salvar Restrições'}
        </Button>

        {/* Info */}
        <Alert className="bg-blue-500/10 border-blue-500/30">
          <AlertDescription className="text-sm text-blue-300">
            <strong>Padrão:</strong> OTC ativado, Forex e Cripto desativados. As mudanças serão aplicadas na próxima vez que o usuário fazer login.
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  )
}
