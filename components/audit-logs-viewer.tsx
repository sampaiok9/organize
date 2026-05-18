'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { History, Search, RefreshCw, Radio } from 'lucide-react'
import { useRealtimeRestrictions } from '@/hooks/use-realtime-restrictions'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

interface AuditLog {
  id: string
  user_email: string
  action: string
  changes: Record<string, any>
  admin_email: string
  timestamp: string
  created_at: string
}

export function AuditLogsViewer() {
  const [logs, setLogs] = useState<AuditLog[]>([])
  const [filteredLogs, setFilteredLogs] = useState<AuditLog[]>([])
  const [loading, setLoading] = useState(true)
  const [searchEmail, setSearchEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isRealtimeConnected, setIsRealtimeConnected] = useState(false)

  const { unsubscribe } = useRealtimeRestrictions((data) => {
    console.log('[v0] Realtime update:', data)
    setIsRealtimeConnected(true)
    // Recarregar logs quando houver mudança em tempo real
    fetchLogs()
  })

  const fetchLogs = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch('/api/admin/audit-logs')
      if (!response.ok) throw new Error('Failed to fetch logs')

      const data = await response.json()
      setLogs(data)
      setFilteredLogs(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch logs')
      console.error('[v0] Error fetching audit logs:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchLogs()
    // Refresh every 30 seconds
    const interval = setInterval(fetchLogs, 30000)
    
    return () => {
      clearInterval(interval)
      unsubscribe()
    }
  }, [])

  useEffect(() => {
    if (searchEmail.trim()) {
      setFilteredLogs(logs.filter((log) => log.user_email.toLowerCase().includes(searchEmail.toLowerCase())))
    } else {
      setFilteredLogs(logs)
    }
  }, [searchEmail, logs])

  const formatDate = (date: string) => {
    return new Intl.DateTimeFormat('pt-BR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }).format(new Date(date))
  }

  return (
    <Card className="bg-[#0f1b2e] border-gray-700">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <History className="w-5 h-5 text-purple-400" />
            <div>
              <CardTitle className="text-white flex items-center gap-2">
                Histórico de Auditoria
                {isRealtimeConnected && (
                  <div className="flex items-center gap-1 px-2 py-1 bg-green-500/20 border border-green-500/40 rounded-full">
                    <Radio className="w-3 h-3 text-green-400 animate-pulse" />
                    <span className="text-xs text-green-300">Tempo Real</span>
                  </div>
                )}
              </CardTitle>
              <CardDescription className="text-gray-400">
                Todas as alterações nas restrições de ativos dos usuários
              </CardDescription>
            </div>
          </div>
          <Button onClick={fetchLogs} variant="outline" size="sm" className="border-gray-600 bg-transparent">
            <RefreshCw className="w-4 h-4 mr-2" />
            Atualizar
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500" />
            <Input
              placeholder="Filtrar por e-mail do usuário..."
              value={searchEmail}
              onChange={(e) => setSearchEmail(e.target.value)}
              className="bg-[#1a2942] border-gray-600 text-white placeholder:text-gray-500 pl-10"
            />
          </div>
        </div>

        {error && (
          <Alert className="bg-red-500/10 border-red-500/30">
            <AlertDescription className="text-red-300">{error}</AlertDescription>
          </Alert>
        )}

        {loading ? (
          <div className="text-center py-8 text-gray-400">Carregando logs...</div>
        ) : filteredLogs.length === 0 ? (
          <div className="text-center py-8 text-gray-400">Nenhum log encontrado</div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-gray-700 hover:bg-transparent">
                  <TableHead className="text-gray-300">Usuário</TableHead>
                  <TableHead className="text-gray-300">Ação</TableHead>
                  <TableHead className="text-gray-300">Alterações</TableHead>
                  <TableHead className="text-gray-300">Admin</TableHead>
                  <TableHead className="text-gray-300">Data/Hora</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredLogs.map((log) => (
                  <TableRow key={log.id} className="border-gray-700 hover:bg-gray-900/50">
                    <TableCell className="text-gray-300 font-mono text-sm">{log.user_email}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="border-purple-500/50 text-purple-300 bg-purple-500/10">
                        {log.action}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm">
                      <div className="space-y-1">
                        {log.changes?.fields_changed?.map((field: string) => (
                          <div key={field} className="text-gray-400">
                            <span className="text-yellow-400">{field}:</span>{' '}
                            <span className="text-red-400">
                              {log.changes.previous?.[field] === true ? '✓' : '✗'}
                            </span>
                            {' → '}
                            <span className="text-green-400">
                              {log.changes.current?.[field] === true ? '✓' : '✗'}
                            </span>
                          </div>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell className="text-gray-400 text-sm">{log.admin_email}</TableCell>
                    <TableCell className="text-gray-400 text-sm whitespace-nowrap">
                      {formatDate(log.timestamp)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}

        <Alert className="bg-blue-500/10 border-blue-500/30">
          <AlertDescription className="text-sm text-blue-300">
            Total de {logs.length} registro(s) de auditoria. Últimas alterações aparecem no topo.
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  )
}
