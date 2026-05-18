"use client"

import { useState, useRef, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { RefreshCw, AlertTriangle, ExternalLink } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"

interface BrokerPanelProps {
  autoRefresh?: boolean
}

export function BrokerPanel({ autoRefresh = false }: BrokerPanelProps) {
  const [iframeError, setIframeError] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [loadTimeout, setLoadTimeout] = useState(false)
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const brokerUrl = "https://zyrooption.com/register"

  const handleIframeError = () => {
    console.log("[v0] Broker iframe error occurred")
    setIframeError(true)
    setIsLoading(false)
  }

  const refreshIframe = () => {
    if (iframeRef.current) {
      console.log("[v0] Refreshing broker iframe")
      setIsLoading(true)
      setIframeError(false)
      setLoadTimeout(false)
      iframeRef.current.src = iframeRef.current.src
    }
  }

  useEffect(() => {
    console.log("[v0] BrokerPanel mounted - URL:", brokerUrl)

    const timeoutId = setTimeout(() => {
      if (isLoading) {
        console.log("[v0] Broker iframe load timeout after 10 seconds")
        setLoadTimeout(true)
        setIsLoading(false)
      }
    }, 10000)

    return () => clearTimeout(timeoutId)
  }, [])

  useEffect(() => {
    if (!autoRefresh) return

    const intervalId = setInterval(() => {
      console.log("[v0] Auto-refreshing broker iframe (30s interval)")
      refreshIframe()
    }, 30000)

    return () => clearInterval(intervalId)
  }, [autoRefresh])

  return (
    <Card className="bg-[#0f1b2e] border-gray-700 -mx-3 md:mx-0">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-white">Visualizar na Corretora</CardTitle>
            <p className="text-sm text-gray-400 mt-1">Rivox Broker</p>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={refreshIframe}
              variant="outline"
              size="sm"
              className="border-gray-600 text-gray-300 hover:bg-gray-700 bg-transparent"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Atualizar
            </Button>
            <Button
              onClick={() => {
                console.log("[v0] Opening broker in new tab:", brokerUrl)
                window.open(brokerUrl, "_blank", "noopener,noreferrer")
              }}
              variant="outline"
              size="sm"
              className="border-blue-600 text-blue-400 hover:bg-blue-600/10 bg-transparent"
            >
              <ExternalLink className="w-4 h-4 mr-2" />
              Nova Aba
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        {iframeError || loadTimeout ? (
          <div className="space-y-4 p-6">
            <Alert className="border-yellow-500 bg-yellow-500/10">
              <AlertTriangle className="h-4 w-4 text-yellow-500" />
              <AlertDescription className="text-yellow-400">
                {iframeError
                  ? "A corretora bloqueou o carregamento em iframe (X-Frame-Options ou CSP)."
                  : "O iframe da corretora está demorando muito para carregar."}
              </AlertDescription>
            </Alert>

            <div className="text-center py-8 space-y-4">
              <p className="text-gray-300">Use o botão abaixo para abrir a plataforma em uma nova aba:</p>
              <Button
                onClick={() => window.open(brokerUrl, "_blank", "noopener,noreferrer")}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                <ExternalLink className="w-4 h-4 mr-2" />
                Acessar Rivox Broker
              </Button>
              <div className="mt-4">
                <Button
                  onClick={() => {
                    setIframeError(false)
                    setLoadTimeout(false)
                    refreshIframe()
                  }}
                  variant="outline"
                  size="sm"
                  className="border-gray-600 text-gray-300 hover:bg-gray-700 bg-transparent"
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Tentar Novamente
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <div className="relative">
            <iframe
              ref={iframeRef}
              src={brokerUrl}
              className="w-full h-[800px] md:h-[850px] lg:h-[600px] border-t border-b border-gray-600"
              title="Rivox Broker Platform"
              allow="clipboard-write; payment; storage-access *; autoplay"
              sandbox="allow-same-origin allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox allow-top-navigation"
              onError={handleIframeError}
              onLoad={(e) => {
                console.log("[v0] Broker iframe loaded successfully")
                try {
                  const iframe = e.target as HTMLIFrameElement
                  setTimeout(() => {
                    try {
                      // Try to access iframe document to check if it's actually loaded
                      const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document
                      if (!iframeDoc) {
                        console.log("[v0] Iframe blocked - no document access")
                        setIframeError(true)
                      }
                    } catch (err) {
                      // Cross-origin access error is expected, means iframe loaded
                      console.log("[v0] Iframe cross-origin (expected) - loaded successfully")
                    }
                    setIsLoading(false)
                  }, 1000)
                } catch (error) {
                  console.log("[v0] Iframe load error:", error)
                  setIframeError(true)
                  setIsLoading(false)
                }
              }}
            />

            {isLoading && (
              <div className="absolute inset-0 bg-[#1a2332] rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-4"></div>
                  <p className="text-gray-400">Carregando plataforma da corretora...</p>
                  <p className="text-gray-500 text-xs mt-2">Se demorar muito, clique em "Nova Aba"</p>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="mt-4 px-6 pb-6 text-xs text-gray-500 text-center">
          <p>Plataforma fornecida por Rivox Broker. URL: {brokerUrl}</p>
        </div>
      </CardContent>
    </Card>
  )
}
