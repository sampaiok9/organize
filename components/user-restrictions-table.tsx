'use client'

import { useEffect, useState } from 'react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { AlertCircle, CheckCircle2, XCircle, RefreshCw, Edit2 } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'

interface UserRestriction {
  id: string
  email: string
  nome_completo: string
  otc_enabled: boolean
  forex_enabled: boolean
  crypto_enabled: boolean
  created_at: string
  updated_at: string
}

interface UserRestrictionsTableProps {
  onEditUser?: (email: string) => void
}

export function UserRestrictionsTable({ onEditUser }: UserRestrictionsTableProps) {
  const [users, setUsers] = useState<UserRestriction[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [isRefreshing, setIsRefreshing] = useState(false)

  const fetchUserRestrictions = async () => {
    try {
      setIsRefreshing(true)
      const response = await fetch('/api/admin/user-restrictions-list')
      if (!response.ok) {
        throw new Error('Falha ao carregar restrições de usuários')
      }
      const data = await response.json()
      setUsers(data)
      setError(null)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro desconhecido'
      setError(message)
      console.error('[v0] Error fetching user restrictions:', err)
    } finally {
      setIsLoading(false)
      setIsRefreshing(false)
    }
  }

  useEffect(() => {
    fetchUserRestrictions()
  }, [])

  const filteredUsers = users.filter(
    (user) =>
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.nome_completo.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const getRestrictionStatus = (user: UserRestriction) => {
    const enabledCount = [user.otc_enabled, user.forex_enabled, user.crypto_enabled].filter(Boolean).length
    return enabledCount
  }

  const getRestrictionColor = (user: UserRestriction) => {
    if (user.otc_enabled && !user.forex_enabled && !user.crypto_enabled) {
      return 'text-yellow-400'
    } else if (user.otc_enabled && user.forex_enabled && user.crypto_enabled) {
      return 'text-green-400'
    } else if (!user.otc_enabled && !user.forex_enabled && !user.crypto_enabled) {
      return 'text-red-500'
    }
    return 'text-blue-400'
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-2 text-blue-400" />
          <p className="text-gray-400">Carregando restrições de usuários...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-3">
        <Input
          placeholder="Pesquisar por e-mail ou nome..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="bg-[#1a2942] border-gray-600 text-white placeholder:text-gray-500 flex-1"
        />
        <Button
          onClick={fetchUserRestrictions}
          disabled={isRefreshing}
          variant="outline"
          className="border-gray-600 text-white hover:bg-gray-900 bg-transparent"
        >
          <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
        </Button>
      </div>

      {error && (
        <Alert className="border-red-500/30 bg-red-500/10">
          <AlertCircle className="w-4 h-4 text-red-400" />
          <AlertDescription className="text-red-400">{error}</AlertDescription>
        </Alert>
      )}

      {filteredUsers.length === 0 && !error && (
        <Alert className="border-blue-500/30 bg-blue-500/10">
          <AlertDescription className="text-blue-300">
            {searchTerm
              ? 'Nenhum usuário encontrado com esses critérios de busca.'
              : 'Nenhum usuário com restrições de ativos configuradas.'}
          </AlertDescription>
        </Alert>
      )}

      {filteredUsers.length > 0 && (
        <div className="border border-gray-700 rounded-lg overflow-hidden">
          <Table>
            <TableHeader className="bg-[#0f1b2e]">
              <TableRow>
                <TableHead className="text-gray-300">E-mail</TableHead>
                <TableHead className="text-gray-300">Nome Completo</TableHead>
                <TableHead className="text-gray-300 text-center">OTC</TableHead>
                <TableHead className="text-gray-300 text-center">Forex</TableHead>
                <TableHead className="text-gray-300 text-center">Cripto</TableHead>
                <TableHead className="text-gray-300 text-center">Ativos Ativos</TableHead>
                <TableHead className="text-gray-300 text-center">Atualizado</TableHead>
                <TableHead className="text-gray-300 text-center">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUsers.map((user) => (
                <TableRow key={user.id} className="border-gray-700 hover:bg-gray-800/50">
                  <TableCell className="text-white font-mono text-sm">{user.email}</TableCell>
                  <TableCell className="text-gray-300">{user.nome_completo || '-'}</TableCell>
                  <TableCell className="text-center">
                    {user.otc_enabled ? (
                      <CheckCircle2 className="w-5 h-5 text-green-500 mx-auto" />
                    ) : (
                      <XCircle className="w-5 h-5 text-gray-500 mx-auto" />
                    )}
                  </TableCell>
                  <TableCell className="text-center">
                    {user.forex_enabled ? (
                      <CheckCircle2 className="w-5 h-5 text-green-500 mx-auto" />
                    ) : (
                      <XCircle className="w-5 h-5 text-gray-500 mx-auto" />
                    )}
                  </TableCell>
                  <TableCell className="text-center">
                    {user.crypto_enabled ? (
                      <CheckCircle2 className="w-5 h-5 text-green-500 mx-auto" />
                    ) : (
                      <XCircle className="w-5 h-5 text-gray-500 mx-auto" />
                    )}
                  </TableCell>
                  <TableCell className={`text-center font-bold ${getRestrictionColor(user)}`}>
                    {getRestrictionStatus(user)}/3
                  </TableCell>
                  <TableCell className="text-gray-400 text-sm">
                    {new Date(user.updated_at).toLocaleDateString('pt-BR')}
                  </TableCell>
                  <TableCell className="text-center">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => onEditUser?.(user.email)}
                      className="text-blue-400 hover:bg-blue-500/10"
                    >
                      <Edit2 className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {filteredUsers.length > 0 && (
        <div className="text-sm text-gray-400">
          Mostrando {filteredUsers.length} de {users.length} usuário(s)
        </div>
      )}
    </div>
  )
}
