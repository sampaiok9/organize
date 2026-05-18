'use client'

import React from "react"

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Upload, CheckCircle, AlertCircle, Loader } from 'lucide-react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

interface CSVRow {
  email: string
  otc_enabled: string
  forex_enabled: string
  crypto_enabled: string
}

interface ProcessResult {
  email: string
  success: boolean
  message: string
}

export function BulkRestrictionsUpload() {
  const [isProcessing, setIsProcessing] = useState(false)
  const [csvData, setCSVData] = useState<CSVRow[]>([])
  const [results, setResults] = useState<ProcessResult[]>([])
  const [error, setError] = useState<string | null>(null)

  const parseCSV = (text: string): CSVRow[] => {
    const lines = text.trim().split('\n')
    if (lines.length < 2) throw new Error('CSV deve conter header e pelo menos 1 linha de dados')

    const headers = lines[0].toLowerCase().split(',').map((h) => h.trim())
    const requiredHeaders = ['email', 'otc_enabled', 'forex_enabled', 'crypto_enabled']

    const missingHeaders = requiredHeaders.filter((h) => !headers.includes(h))
    if (missingHeaders.length > 0) {
      throw new Error(`Headers obrigatórios faltando: ${missingHeaders.join(', ')}`)
    }

    const emailIndex = headers.indexOf('email')
    const otcIndex = headers.indexOf('otc_enabled')
    const forexIndex = headers.indexOf('forex_enabled')
    const cryptoIndex = headers.indexOf('crypto_enabled')

    const rows: CSVRow[] = []
    for (let i = 1; i < lines.length; i++) {
      const parts = lines[i].split(',').map((p) => p.trim())
      if (parts.length < 4) continue

      rows.push({
        email: parts[emailIndex],
        otc_enabled: parts[otcIndex],
        forex_enabled: parts[forexIndex],
        crypto_enabled: parts[cryptoIndex],
      })
    }

    return rows
  }

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    setError(null)
    setCSVData([])
    setResults([])

    try {
      const text = await file.text()
      const parsed = parseCSV(text)
      setCSVData(parsed)
      console.log('[v0] CSV parsed:', parsed.length, 'rows')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao fazer parse do CSV'
      setError(message)
      console.error('[v0] CSV parse error:', err)
    }
  }

  const processBulkUpdate = async () => {
    if (csvData.length === 0) {
      setError('Nenhum dado CSV carregado')
      return
    }

    setIsProcessing(true)
    setResults([])
    const newResults: ProcessResult[] = []

    for (const row of csvData) {
      try {
        const otcEnabled = row.otc_enabled.toLowerCase() === 'true' || row.otc_enabled === '1'
        const forexEnabled = row.forex_enabled.toLowerCase() === 'true' || row.forex_enabled === '1'
        const cryptoEnabled = row.crypto_enabled.toLowerCase() === 'true' || row.crypto_enabled === '1'

        const response = await fetch(`/api/admin/user-restrictions/${encodeURIComponent(row.email)}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            'x-admin-email': 'bulk-update@system',
          },
          body: JSON.stringify({
            otc_enabled: otcEnabled,
            forex_enabled: forexEnabled,
            crypto_enabled: cryptoEnabled,
          }),
        })

        if (response.ok) {
          newResults.push({
            email: row.email,
            success: true,
            message: 'Atualizado com sucesso',
          })
        } else {
          const data = await response.json()
          newResults.push({
            email: row.email,
            success: false,
            message: data.error || `Erro: ${response.statusText}`,
          })
        }

        setResults([...newResults])
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Erro desconhecido'
        newResults.push({
          email: row.email,
          success: false,
          message,
        })
        setResults([...newResults])
      }
    }

    setIsProcessing(false)
    console.log('[v0] Bulk update completed:', newResults.length, 'users processed')
  }

  const downloadTemplate = () => {
    const template = `email,otc_enabled,forex_enabled,crypto_enabled
usuario1@exemplo.com,true,false,false
usuario2@exemplo.com,true,true,false
usuario3@exemplo.com,true,false,true`

    const blob = new Blob([template], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'template-restricoes.csv'
    a.click()
    window.URL.revokeObjectURL(url)
  }

  const successCount = results.filter((r) => r.success).length
  const failureCount = results.filter((r) => !r.success).length

  return (
    <Card className="bg-[#0f1b2e] border-gray-700">
      <CardHeader>
        <div className="flex items-center gap-3">
          <Upload className="w-5 h-5 text-blue-400" />
          <div>
            <CardTitle className="text-white">Atualização em Lote (CSV)</CardTitle>
            <CardDescription className="text-gray-400">
              Atualize restrições de múltiplos usuários usando um arquivo CSV
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {error && (
          <Alert className="bg-red-500/10 border-red-500/30">
            <AlertCircle className="w-4 h-4 text-red-400" />
            <AlertDescription className="text-red-300 ml-2">{error}</AlertDescription>
          </Alert>
        )}

        <div className="space-y-2">
          <label className="text-sm text-gray-300 block">
            Carregue um arquivo CSV com as restrições dos usuários
          </label>
          <div className="flex gap-2">
            <input
              type="file"
              accept=".csv"
              onChange={handleFileUpload}
              disabled={isProcessing}
              className="flex-1 px-3 py-2 bg-[#1a2942] border border-gray-600 rounded-lg text-gray-300 file:bg-blue-600 file:text-white file:border-0 file:px-3 file:py-1 file:mr-3 file:rounded"
            />
            <Button
              onClick={downloadTemplate}
              variant="outline"
              className="border-gray-600 text-gray-300 hover:bg-gray-900 bg-transparent"
            >
              Baixar Template
            </Button>
          </div>
        </div>

        {csvData.length > 0 && (
          <Alert className="bg-blue-500/10 border-blue-500/30">
            <AlertCircle className="w-4 h-4 text-blue-400" />
            <AlertDescription className="text-blue-300 ml-2">
              {csvData.length} usuários carregados. Clique em "Processar" para aplicar as mudanças.
            </AlertDescription>
          </Alert>
        )}

        {csvData.length > 0 && (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-gray-700 hover:bg-transparent">
                  <TableHead className="text-gray-300">E-mail</TableHead>
                  <TableHead className="text-gray-300">OTC</TableHead>
                  <TableHead className="text-gray-300">Forex</TableHead>
                  <TableHead className="text-gray-300">Cripto</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {csvData.slice(0, 5).map((row, idx) => (
                  <TableRow key={idx} className="border-gray-700 hover:bg-gray-900/50">
                    <TableCell className="text-gray-300 font-mono text-sm">{row.email}</TableCell>
                    <TableCell>
                      <Badge
                        className={
                          row.otc_enabled.toLowerCase() === 'true' || row.otc_enabled === '1'
                            ? 'bg-green-500/20 text-green-300 border-green-500/30'
                            : 'bg-red-500/20 text-red-300 border-red-500/30'
                        }
                      >
                        {row.otc_enabled}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={
                          row.forex_enabled.toLowerCase() === 'true' || row.forex_enabled === '1'
                            ? 'bg-green-500/20 text-green-300 border-green-500/30'
                            : 'bg-red-500/20 text-red-300 border-red-500/30'
                        }
                      >
                        {row.forex_enabled}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={
                          row.crypto_enabled.toLowerCase() === 'true' || row.crypto_enabled === '1'
                            ? 'bg-green-500/20 text-green-300 border-green-500/30'
                            : 'bg-red-500/20 text-red-300 border-red-500/30'
                        }
                      >
                        {row.crypto_enabled}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {csvData.length > 5 && (
              <div className="text-sm text-gray-400 mt-2">... e mais {csvData.length - 5} usuários</div>
            )}
          </div>
        )}

        {csvData.length > 0 && (
          <Button
            onClick={processBulkUpdate}
            disabled={isProcessing}
            className="w-full bg-green-600 hover:bg-green-700 text-white"
          >
            {isProcessing ? (
              <>
                <Loader className="w-4 h-4 mr-2 animate-spin" />
                Processando... ({results.length}/{csvData.length})
              </>
            ) : (
              `Processar ${csvData.length} Usuários`
            )}
          </Button>
        )}

        {results.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-1 text-green-400">
                <CheckCircle className="w-4 h-4" />
                {successCount} sucesso(s)
              </div>
              {failureCount > 0 && (
                <div className="flex items-center gap-1 text-red-400">
                  <AlertCircle className="w-4 h-4" />
                  {failureCount} falha(s)
                </div>
              )}
            </div>

            <div className="overflow-y-auto max-h-96 border border-gray-700 rounded-lg">
              <Table>
                <TableHeader className="sticky top-0 bg-[#1a2942]">
                  <TableRow className="border-gray-700 hover:bg-transparent">
                    <TableHead className="text-gray-300">E-mail</TableHead>
                    <TableHead className="text-gray-300">Status</TableHead>
                    <TableHead className="text-gray-300">Mensagem</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {results.map((result, idx) => (
                    <TableRow key={idx} className="border-gray-700 hover:bg-gray-900/50">
                      <TableCell className="text-gray-300 font-mono text-sm">{result.email}</TableCell>
                      <TableCell>
                        {result.success ? (
                          <Badge className="bg-green-500/20 text-green-300 border-green-500/30">
                            Sucesso
                          </Badge>
                        ) : (
                          <Badge className="bg-red-500/20 text-red-300 border-red-500/30">Falha</Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-sm text-gray-400">{result.message}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        )}

        <Alert className="bg-yellow-500/10 border-yellow-500/30">
          <AlertCircle className="w-4 h-4 text-yellow-400" />
          <AlertDescription className="text-yellow-300 ml-2 text-sm">
            <strong>Formato do CSV:</strong> A primeira linha deve conter headers: email,
            otc_enabled, forex_enabled, crypto_enabled. Use true/false ou 1/0 para os valores booleanos.
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  )
}
