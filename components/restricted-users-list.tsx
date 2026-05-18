'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { RefreshCw, Users, Lock, Unlock, Trash2 } from 'lucide-react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

interface RestrictedUser {
  email: string
  otc_enabled: boolean
  forex_enabled: boolean
  crypto_enabled: boolean
  created_at: string
  updated_at: string
}

interface RestrictedUsersListProps {
  onUserSelect?: (email: string) => void
}

export function RestrictedUsersList({ onUserSelect }: RestrictedUsersListProps) {
  const [users, setUsers] = useState<RestrictedUser[]>([])
  const [loading, setLoading] = useState(false)
  const [total, setTotal] = useState(0)
  const [deletingEmail, setDeletingEmail] = useState<string | null>(null)

  const fetchUsers = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/admin/restricted-users')
      if (response.ok) {
        const data = await response.json()
        setUsers(data.users)
        setTotal(data.total)
        console.log('[v0] Loaded restricted users:', data.total)
      }
    } catch (error) {
      console.error('[v0] Error loading users:', error)
    } finally {
      setLoading(false)
    }
  }

  const deleteUser = async (email: string) => {
    if (!confirm(`Tem certeza que deseja remover as restrições de ${email}?`)) {
      return
    }

    try {
      setDeletingEmail(email)
      const response = await fetch(`/api/admin/user-restrictions/${encodeURIComponent(email)}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        console.log('[v0] User restrictions deleted:', email)
        setUsers(users.filter(u => u.email !== email))
        setTotal(total - 1)
      } else {
        const error = await response.json()
        console.error('[v0] Error deleting user:', error)
        alert('Erro ao remover restrições: ' + (error.error || 'Desconhecido'))
      }
    } catch (error) {
      console.error('[v0] Error:', error)
      alert('Erro ao remover restrições')
    } finally {
      setDeletingEmail(null)
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [])

  const getRestrictionSummary = (user: RestrictedUser) => {
    const enabled = []
    if (user.otc_enabled) enabled.push('OTC')
    if (user.forex_enabled) enabled.push('Forex')
    if (user.crypto_enabled) enabled.push('Crypto')
    return enabled.length > 0 ? enabled.join(', ') : 'Nenhum'
  }

  return (
    <Card className="bg-[#0f1b2e] border-gray-700">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Users className="w-5 h-5 text-green-400" />
            <div>
              <CardTitle className="text-white">Usuários com Restrições</CardTitle>
              <CardDescription className="text-gray-400">
                Total: {total} usuário(s) com restrições de ativos configuradas
              </CardDescription>
            </div>
          </div>
          <Button
            onClick={fetchUsers}
            disabled={loading}
            variant="outline"
            size="sm"
            className="border-gray-600 bg-transparent"
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Atualizar
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {users.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            <Lock className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>Nenhum usuário com restrições configuradas ainda.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-gray-700 hover:bg-transparent">
                  <TableHead className="text-gray-300">E-mail</TableHead>
                  <TableHead className="text-gray-300">Nome</TableHead>
                  <TableHead className="text-gray-300">Ativos Habilitados</TableHead>
                  <TableHead className="text-gray-300">OTC</TableHead>
                  <TableHead className="text-gray-300">Forex</TableHead>
                  <TableHead className="text-gray-300">Crypto</TableHead>
                  <TableHead className="text-gray-300">Última Atualização</TableHead>
                  <TableHead className="text-gray-300">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user) => (
                  <TableRow
                    key={user.email}
                    className="border-gray-700 hover:bg-gray-900/50"
                  >
                    <TableCell className="text-white font-mono text-sm">
                      {user.email}
                    </TableCell>
                    <TableCell>
                      <span className="text-blue-300 text-sm">
                        {getRestrictionSummary(user)}
                      </span>
                    </TableCell>
                    <TableCell>
                      {user.otc_enabled ? (
                        <Badge className="bg-green-500/20 text-green-300 border-green-500/30">
                          ✓ Habilitado
                        </Badge>
                      ) : (
                        <Badge className="bg-red-500/20 text-red-300 border-red-500/30">
                          ✗ Desabilitado
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      {user.forex_enabled ? (
                        <Badge className="bg-green-500/20 text-green-300 border-green-500/30">
                          ✓ Habilitado
                        </Badge>
                      ) : (
                        <Badge className="bg-red-500/20 text-red-300 border-red-500/30">
                          ✗ Desabilitado
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      {user.crypto_enabled ? (
                        <Badge className="bg-green-500/20 text-green-300 border-green-500/30">
                          ✓ Habilitado
                        </Badge>
                      ) : (
                        <Badge className="bg-red-500/20 text-red-300 border-red-500/30">
                          ✗ Desabilitado
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-gray-400 text-sm">
                      {new Date(user.updated_at).toLocaleDateString('pt-BR')}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        {onUserSelect && (
                          <Button
                            onClick={() => onUserSelect(user.email)}
                            variant="outline"
                            size="sm"
                            className="border-blue-600 text-blue-400 hover:bg-blue-600/10"
                          >
                            Editar
                          </Button>
                        )}
                        <Button
                          onClick={() => deleteUser(user.email)}
                          disabled={deletingEmail === user.email}
                          variant="outline"
                          size="sm"
                          className="border-red-600 text-red-400 hover:bg-red-600/10"
                        >
                          <Trash2 className="w-4 h-4 mr-1" />
                          {deletingEmail === user.email ? 'Deletando...' : 'Deletar'}
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
