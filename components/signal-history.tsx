"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { memo } from "react"

interface Signal {
  id: string
  time: string
  asset: string
  action: "COMPRA" | "VENDA"
  expiration: string
  status: "PENDENTE" | "EXPIRADO"
  startTime: Date
  expireAt: Date
}

interface SignalHistoryProps {
  signals: Signal[]
}

// Memoized row component to prevent unnecessary re-renders
const SignalRow = memo(function SignalRow({ signal }: { signal: Signal }) {
  return (
    <TableRow className="border-gray-600 hover:bg-gray-800/50">
      <TableCell className="text-white font-medium">{signal.time}</TableCell>
      <TableCell className="text-white">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-green-400 rounded-full"></div>
          {signal.asset}
        </div>
      </TableCell>
      <TableCell>
        <Badge
          className={`${
            signal.action === "COMPRA"
              ? "bg-green-500/20 text-green-400 border-green-500/30"
              : "bg-red-500/20 text-red-400 border-red-500/30"
          }`}
        >
          {signal.action}
        </Badge>
      </TableCell>
      <TableCell className="text-white">{signal.expiration}</TableCell>
      <TableCell>
        <Badge
          className={`${
            signal.status === "PENDENTE"
              ? "bg-yellow-500/20 text-yellow-400 border-yellow-500/30"
              : "bg-gray-500/20 text-gray-400 border-gray-500/30"
          }`}
        >
          {signal.status}
        </Badge>
      </TableCell>
    </TableRow>
  )
})

export const SignalHistory = memo(function SignalHistory({ signals }: SignalHistoryProps) {
  if (signals.length === 0) {
    return (
      <Card className="bg-[#0f1b2e] border-gray-700">
        <CardHeader>
          <CardTitle className="text-white">Histórico de Sinais</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-gray-400">
            Nenhum sinal gerado ainda. Gere seu primeiro sinal acima.
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="bg-[#0f1b2e] border-gray-700">
      <CardHeader>
        <CardTitle className="text-white">Histórico de Sinais</CardTitle>
        <p className="text-sm text-gray-400">Últimos {signals.length} sinais gerados</p>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-gray-600 hover:bg-transparent">
                <TableHead className="text-gray-300">Hora</TableHead>
                <TableHead className="text-gray-300">Ativo</TableHead>
                <TableHead className="text-gray-300">Ação</TableHead>
                <TableHead className="text-gray-300">Expiração</TableHead>
                <TableHead className="text-gray-300">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {signals.map((signal) => (
                <SignalRow key={signal.id} signal={signal} />
              ))}
            </TableBody>
          </Table>
        </div>

        {signals.length >= 5 && (
          <div className="mt-4 text-center">
            <p className="text-sm text-gray-400">Mostrando os últimos 5 sinais gerados</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
})
