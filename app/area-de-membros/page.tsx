"use client"

import type React from "react"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  Play,
  Clock,
  CheckCircle,
  MessageCircle,
  Mail,
  X,
  HeadphonesIcon,
  Bot,
  Bell,
  GraduationCap,
  CandlestickChart,
  Home,
  BarChart3,
  TrendingUp,
  Lock,
  ShoppingBag,
  ChevronDown,
} from "lucide-react"
import { BottomNav } from "@/components/bottom-nav"

interface LiveState {
  url: string | null
  source: string | null
  updatedAt: number | null
}

interface VipStatus {
  isVip: boolean
  balance: number
}

export default function MemberArea() {
  const [selectedModule, setSelectedModule] = useState("Todos os Módulos")
  const [selectedFilter, setSelectedFilter] = useState("Todas as Aulas")
  const [selectedVideoLesson, setSelectedVideoLesson] = useState<string | null>(null)

  const [hasWatchedLesson, setHasWatchedLesson] = useState(false)
  const [showWatchConfirmPopup, setShowWatchConfirmPopup] = useState(false)
  const [pendingNavigation, setPendingNavigation] = useState<string | null>(null)

  const [liveState, setLiveState] = useState<LiveState>({
    url: null,
    source: null,
    updatedAt: null,
  })
  const [vipStatus, setVipStatus] = useState<VipStatus | null>(null)
  const [showVipModal, setShowVipModal] = useState(false)
  const [showWaitingModal, setShowWaitingModal] = useState(false)
  const [waitingCountdown, setWaitingCountdown] = useState("")

  useEffect(() => {
    if (typeof window === "undefined") return

    const fetchLiveState = async () => {
      try {
        const controller = new AbortController()
        const timeoutId = setTimeout(() => controller.abort(), 5000)

        const response = await fetch("/api/live/public", { signal: controller.signal })
        clearTimeout(timeoutId)

        if (response.ok) {
          const data = await response.json()
          setLiveState(data)
        }
      } catch (error) {
        console.error("[v0] Error fetching live state:", error)
      }
    }

    fetchLiveState()
    const pollInterval = setInterval(fetchLiveState, 30000)

    return () => {
      clearInterval(pollInterval)
    }
  }, [])

  useEffect(() => {
    const checkVipStatus = async () => {
      const token = localStorage.getItem("mybroker_token")
      const userId = localStorage.getItem("mybroker_user_id")

      if (!token) {
        setVipStatus({ isVip: false, balance: 0 })
        return
      }

      try {
        const response = await fetch("/api/user/vip-status", {
          headers: {
            "api-token": token,
            "x-user-id": userId || "",
          },
        })

        if (response.ok) {
          const data = await response.json()
          setVipStatus({ isVip: data.isVip, balance: data.balance })
        } else {
          setVipStatus({ isVip: false, balance: 0 })
        }
      } catch (error) {
        console.error("[v0] Error checking VIP status:", error)
        setVipStatus({ isVip: false, balance: 0 })
      }
    }

    checkVipStatus()
  }, [])

  const calculateCountdown = () => {
    const now = new Date()
    const brtOffset = -3 * 60
    const utcNow = now.getTime() + now.getTimezoneOffset() * 60000
    const brtNow = new Date(utcNow + brtOffset * 60000)

    const target = new Date(brtNow)
    target.setHours(10, 15, 0, 0)

    if (brtNow > target) {
      target.setDate(target.getDate() + 1)
    }

    const diff = target.getTime() - brtNow.getTime()
    const hours = Math.floor(diff / (1000 * 60 * 60))
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
    const seconds = Math.floor((diff % (1000 * 60)) / 1000)

    return `${hours}h ${minutes}m ${seconds}s`
  }

  useEffect(() => {
    if (!showWaitingModal) return

    const updateCountdown = () => {
      setWaitingCountdown(calculateCountdown())
    }

    updateCountdown()
    const interval = setInterval(updateCountdown, 1000)

    return () => clearInterval(interval)
  }, [showWaitingModal])

  useEffect(() => {
    if (!showWaitingModal) return

    const checkForLink = async () => {
      try {
        const response = await fetch("/api/live/public")
        if (response.ok) {
          const data = await response.json()
          if (data.url) {
            setLiveState(data)
            setTimeout(() => {
              window.open(data.url, "_blank")
              setShowWaitingModal(false)
            }, 3000)
          }
        }
      } catch (error) {
        console.error("[v0] Error checking for live link:", error)
      }
    }

    const interval = setInterval(checkForLink, 30000)
    return () => clearInterval(interval)
  }, [showWaitingModal])

  const handleLiveClick = () => {
    console.log("[v0] Live button clicked - Live URL:", liveState.url)

    if (liveState.url) {
      window.open(liveState.url, "_blank")
    } else {
      setShowWaitingModal(true)
    }
  }

  const modules = [
    {
      id: 1,
      title: "Módulo 1",
      lessons: [
        {
          title: "Gerador de Sinais",
          description: "Aprenda a realizar operações manuais com os sinais gerado por inteligência artificial.",
          duration: "18:45",
          completed: true,
          thumbnail: "/images/img-0960.png",
          videoUrl: "https://www.youtube.com/embed/YH2A0m9F9Fs",
        },
        {
          title: "Gerenciamento de Capital",
          description: "Aprenda a gerenciar seus investimento dentro do App usando a calculadora",
          duration: "15:30",
          completed: true,
          thumbnail: "/images/img-0962.png",
          videoUrl: "https://www.youtube.com/embed/OLFHnpZwedQ",
        },
        {
          title: "Bot Automático",
          description: "Aprenda a usar o Bot Automático de operações com Inteligência Artificial",
          duration: "15:30",
          completed: true,
          thumbnail: "/images/img-0961.png",
          videoUrl: "https://www.youtube.com/embed/nr9eqkNHun8",
        },
      ],
    },
  ]

  const openVideoPopup = (lesson: any, lessonId: string) => {
    setHasWatchedLesson(true)
    setSelectedVideoLesson(lessonId)
    console.log(`[v0] Opening video popup for lesson: ${lessonId}`)
  }

  const handleNavigationClick = (e: React.MouseEvent, href: string) => {
    if (!hasWatchedLesson) {
      e.preventDefault()
      setPendingNavigation(href)
      setShowWatchConfirmPopup(true)
    }
  }

  const handleWatchConfirm = (watched: boolean) => {
    setShowWatchConfirmPopup(false)
    if (watched && pendingNavigation) {
      window.location.href = pendingNavigation
    } else if (!watched) {
      setPendingNavigation(null)
    }
  }

  // Get selected lesson data
  const getSelectedLesson = () => {
    if (!selectedVideoLesson) return null
    for (const mod of modules) {
      for (let i = 0; i < mod.lessons.length; i++) {
        if (`${mod.id || i}-${i}` === selectedVideoLesson) {
          return mod.lessons[i]
        }
      }
    }
    return null
  }

  const selectedLessonData = getSelectedLesson()

  return (
    <div className="min-h-screen bg-[#0F141B] flex">
      {/* Left Sidebar */}
      <div className="w-16 bg-[#0f1b2e] p-4 hidden lg:flex flex-col items-center space-y-6 border-r border-gray-700">
        <nav className="flex flex-col space-y-4">
          <Link
            href="/"
            onClick={(e) => handleNavigationClick(e, "/")}
            className="group relative p-3 rounded-xl text-gray-400 hover:text-white hover:bg-[#1a2332] transition-all duration-200 hover:scale-105"
          >
            <Home className="w-6 h-6" />
            <div className="absolute left-full ml-3 top-1/2 -translate-y-1/2 bg-gray-900 text-white px-3 py-2 rounded-lg text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50 shadow-xl border border-gray-700">
              Dashboard
              <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-gray-900"></div>
            </div>
          </Link>

          <Link
            href="/bots"
            onClick={(e) => handleNavigationClick(e, "/bots")}
            className="group relative p-3 rounded-xl text-gray-400 hover:text-white hover:bg-[#1a2332] transition-all duration-200 hover:scale-105"
          >
            <Bot className="w-6 h-6" />
            <div className="absolute left-full ml-3 top-1/2 -translate-y-1/2 bg-gray-900 text-white px-3 py-2 rounded-lg text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50 shadow-xl border border-gray-700">
              Operar
              <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-gray-900"></div>
            </div>
          </Link>

          <Link
            href="/gerenciamento"
            onClick={(e) => handleNavigationClick(e, "/gerenciamento")}
            className="group relative p-3 rounded-xl text-gray-400 hover:text-white hover:bg-[#1a2332] transition-all duration-200 hover:scale-105"
          >
            <BarChart3 className="w-6 h-6" />
            <div className="absolute left-full ml-3 top-1/2 -translate-y-1/2 bg-gray-900 text-white px-3 py-2 rounded-lg text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50 shadow-xl border border-gray-700">
              Gerenciamento
              <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-gray-900"></div>
            </div>
          </Link>

          <Link
            href="/area-de-membros"
            className="group relative p-3 rounded-xl bg-gradient-to-br from-slate-800 via-purple-900/80 to-slate-900 text-white shadow-lg hover:from-slate-700 hover:via-purple-800/80 hover:to-slate-800 transition-all duration-200 hover:scale-105"
          >
            <GraduationCap className="w-6 h-6" />
            <div className="absolute left-full ml-3 top-1/2 -translate-y-1/2 bg-gray-900 text-white px-3 py-2 rounded-lg text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50 shadow-xl border border-gray-700">
              Treinamento
              <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-gray-900"></div>
            </div>
          </Link>

          <Link
            href="/sinais"
            onClick={(e) => handleNavigationClick(e, "/sinais")}
            className="group relative p-3 rounded-xl text-gray-400 hover:text-white hover:bg-[#1a2332] transition-all duration-200 hover:scale-105"
          >
            <Bell className="w-6 h-6" />
            <div className="absolute left-full ml-3 top-1/2 -translate-y-1/2 bg-gray-900 text-white px-3 py-2 rounded-lg text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50 shadow-xl border border-gray-700">
              Sinais
              <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-gray-900"></div>
            </div>
          </Link>

          <Link
            href="/marketplace"
            onClick={(e) => handleNavigationClick(e, "/marketplace")}
            className="group relative p-3 rounded-xl text-gray-400 hover:text-white hover:bg-[#1a2332] transition-all duration-200 hover:scale-105"
          >
            <ShoppingBag className="w-6 h-6" />
            <div className="absolute left-full ml-3 top-1/2 -translate-y-1/2 bg-gray-900 text-white px-3 py-2 rounded-lg text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50 shadow-xl border border-gray-700">
              Marketplace
              <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-gray-900"></div>
            </div>
          </Link>

          <Link
            href="/copytrader"
            onClick={(e) => handleNavigationClick(e, "/copytrader")}
            className="group relative p-3 rounded-xl text-gray-400 hover:text-white hover:bg-[#1a2332] transition-all duration-200 hover:scale-105"
          >
            <CandlestickChart className="w-6 h-6" />
            <div className="absolute left-full ml-3 top-1/2 -translate-y-1/2 bg-gray-900 text-white px-3 py-2 rounded-lg text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50 shadow-xl border border-gray-700">
              Copy Trader
              <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-gray-900"></div>
            </div>
          </Link>

          <Link
            href="/formulario"
            onClick={(e) => handleNavigationClick(e, "/formulario")}
            className="group relative p-3 rounded-xl text-gray-400 hover:text-white hover:bg-[#1a2332] transition-all duration-200 hover:scale-105"
          >
            <TrendingUp className="w-6 h-6" />
            <div className="absolute left-full ml-3 top-1/2 -translate-y-1/2 bg-gray-900 text-white px-3 py-2 rounded-lg text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50 shadow-xl border border-gray-700">
              Alavancagem
              <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-gray-900"></div>
            </div>
          </Link>
        </nav>
      </div>

      {/* Main Content Wrapper */}
      <div className="flex-1 pb-20 lg:pb-0">
        {/* Header */}
        <header className="bg-[#1a2332] px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <img src="/logo-apollo.png" alt="Apollo" className="h-16 w-auto" />
          </div>
          <div className="flex items-center gap-3">
            <Link href="/" onClick={(e) => handleNavigationClick(e, "/")}>
              <Button
                variant="outline"
                size="sm"
                className="bg-transparent border border-white/20 text-white hover:bg-white hover:text-black px-4 py-2 rounded-xl text-sm transition-all duration-200"
              >
                Voltar ao Início
              </Button>
            </Link>
          </div>
        </header>

        {/* Hero Section */}

        <div className="max-w-7xl mx-auto px-6 py-12">
          {/* Progress Section */}

          {/* Course Content */}
          <div className="mb-16">
            <div className="text-center mb-12">
              <h3 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-orange-500 to-yellow-500 mb-4 animate-pulse">
                 Atenção Importante - Assistir as Aulas Abaixo
              </h3>
              <div className="flex justify-center mt-6 mb-4">
                <ChevronDown className="w-12 h-12 text-yellow-500 animate-bounce" />
              </div>
              <p className="text-gray-400 text-lg">Acesse todo o conteúdo do curso e evolua seus conhecimentos</p>
            </div>

            {/* Modules */}
            <div className="space-y-12">
              {modules.map((module) => (
                <div key={module.id}>
                  <h4 className="text-2xl font-bold text-white mb-8 flex items-center gap-3">
                    <span className="bg-gradient-to-r from-purple-600 to-purple-700 text-white w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shadow-lg">
                      {module.id}
                    </span>
                    {module.title}
                  </h4>

                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                    {module.lessons.map((lesson, index) => {
                      const lessonId = `${module.id || index}-${index}`
                      return (
                        <Card
                          key={lessonId}
                          className="bg-[#1a2332] border-gray-700/50 hover:border-purple-500/50 transition-all duration-300 cursor-pointer group hover:shadow-2xl hover:shadow-purple-500/10 rounded-2xl overflow-hidden"
                          onClick={() => openVideoPopup(lesson, lessonId)}
                        >
                          <div className="relative">
                          <img
                            src={lesson.thumbnail || "/placeholder.svg"}
                            alt={lesson.title}
                            className="w-full h-48 object-cover"
                          />
                          <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300">
                            <div
                              className="absolute inset-0 bg-cover bg-center opacity-30"
                              style={{ backgroundImage: `url(${lesson.thumbnail || "/placeholder.svg"})` }}
                            />
                            <div className="bg-white/20 backdrop-blur-sm rounded-full p-4 relative z-10">
                              <Play className="w-8 h-8 text-white" />
                            </div>
                          </div>

                          {lesson.completed && (
                            <div className="absolute top-3 left-3 bg-green-500 rounded-full p-2 shadow-lg">
                              <CheckCircle className="w-5 h-5 text-white" />
                            </div>
                          )}
                        </div>
                        <div className="p-6">
                          <h5 className="font-bold text-white mb-3 text-xl line-clamp-2 group-hover:text-purple-300 transition-colors">
                            {lesson.title}
                          </h5>
                          <p className="text-gray-400 text-sm mb-4 line-clamp-3 leading-relaxed">
                            {lesson.description}
                          </p>
                          <div className="flex items-center justify-between">
                            <span className="bg-purple-600/20 text-purple-300 px-3 py-1 rounded-full text-xs font-medium">
                              Aula {index + 1}
                            </span>
                          </div>
                        </div>
                        </Card>
                        )
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Help Section */}
          <Card className="bg-gradient-to-br from-[#1a2332] to-[#1f2937] border-gray-700/50 shadow-2xl rounded-2xl">
            <div className="p-12 text-center">
              <div className="mb-6">
                <div className="w-16 h-16 bg-gradient-to-r from-purple-600 to-purple-700 rounded-full flex items-center justify-center mx-auto mb-4">
                  <HeadphonesIcon className="w-8 h-8 text-white" />
                </div>
                <h3 className="font-bold text-white mb-3 text-2xl">Precisa de Ajuda?</h3>
                <p className="text-gray-400 max-w-2xl mx-auto text-base">
                  Nossa equipe está aqui para ajudar você em sua jornada de aprendizado. Entre em contato conosco!
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-4 justify-center max-w-md mx-auto">
                <a href="https://t.me/axecashsuporte" target="_blank" rel="noopener noreferrer" className="flex-1">
                  <Button className="w-full bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white font-semibold py-3 px-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300">
                    <MessageCircle className="w-5 h-5 mr-2" />
                    Suporte
                  </Button>
                </a>
                <Button
                  variant="outline"
                  className="flex-1 border-2 border-purple-500/50 text-purple-300 hover:bg-purple-600 hover:text-white bg-transparent font-semibold py-3 px-6 rounded-xl transition-all duration-300"
                >
                  <Mail className="w-5 h-5 mr-2" />
                  Enviar Email
                </Button>
              </div>
            </div>
          </Card>
        </div>

        {/* Mobile Navigation */}
        <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-[#0f1b2e] border-t border-gray-700 p-3 z-50">
          <div className="flex items-center justify-between gap-2 px-2">
            <Link href="/area-de-membros" className="flex flex-col items-center justify-center gap-1 min-w-0">
              <div className="w-6 h-6 flex items-center justify-center">
                <GraduationCap className="w-6 h-6 text-gray-300" />
              </div>
              <span className="text-xs text-gray-300 font-medium text-center">Treinamento</span>
            </Link>

            <Link
              href="/bots"
              onClick={(e) => handleNavigationClick(e, "/bots")}
              className="flex flex-col items-center justify-center gap-1 min-w-0"
            >
              <div className="w-6 h-6 flex items-center justify-center">
                <Bot className="w-6 h-6 text-gray-300" />
              </div>
              <span className="text-xs text-gray-300 font-medium text-center">Operar</span>
            </Link>

            <button onClick={handleLiveClick} className="flex flex-col items-center justify-center gap-1 min-w-0">
              <div className="w-6 h-6 flex items-center justify-center">
                <Play className="w-6 h-6 text-gray-300" />
              </div>
              <span className="text-xs text-gray-300 font-medium text-center">Live</span>
            </button>

            <Link
              href="/gerenciamento-automatico"
              onClick={(e) => handleNavigationClick(e, "/gerenciamento-automatico")}
              className="flex flex-col items-center justify-center gap-1 min-w-0"
            >
              <div className="w-6 h-6 flex items-center justify-center">
                <BarChart3 className="w-6 h-6 text-gray-300" />
              </div>
              <span className="text-xs text-gray-300 font-medium text-center">Gerenciamento</span>
            </Link>
          </div>
        </div>
      </div>

      {showWatchConfirmPopup && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-[#1a2332] rounded-2xl p-8 max-w-md w-full border border-gray-700 shadow-2xl">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-gradient-to-r from-red-500 to-orange-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <GraduationCap className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-3">Já assistiu todas as aulas?</h3>
              <p className="text-gray-400">
                É importante assistir o conteúdo das aulas antes de começar a operar para obter melhores resultados.
              </p>
            </div>
            <div className="flex gap-3">
              <Button
                onClick={() => handleWatchConfirm(false)}
                variant="outline"
                className="flex-1 border-2 border-gray-600 text-gray-300 hover:bg-gray-700 hover:text-white bg-transparent font-semibold py-3 rounded-xl"
              >
                NÃO
              </Button>
              <Button
                onClick={() => handleWatchConfirm(true)}
                className="flex-1 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-semibold py-3 rounded-xl"
              >
                SIM
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Video Popup Modal */}
      {selectedVideoLesson && selectedLessonData && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center p-2 md:p-4 z-50">
          <div className="bg-[#1a2332] rounded-lg md:rounded-2xl w-full max-w-full md:max-w-5xl h-[95vh] md:h-auto border border-gray-700 shadow-2xl overflow-auto flex flex-col">
            <div className="flex items-center justify-between p-3 md:p-4 border-b border-gray-700 sticky top-0 bg-[#1a2332] z-10 flex-shrink-0">
              <h3 className="text-base md:text-xl font-bold text-white truncate flex-1">{selectedLessonData.title}</h3>
              <button
                onClick={() => setSelectedVideoLesson(null)}
                className="ml-2 p-2 hover:bg-gray-700 rounded-lg transition-colors flex-shrink-0"
              >
                <X className="w-5 h-5 md:w-6 md:h-6 text-white" />
              </button>
            </div>
            <div className="aspect-video w-full flex-1">
              <iframe
                src={selectedLessonData.videoUrl}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              ></iframe>
            </div>
          </div>
        </div>
      )}

      {showVipModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
          <div className="bg-[#1a2332] rounded-2xl p-8 max-w-md w-full relative shadow-2xl border border-gray-700/50">
            <button
              onClick={() => setShowVipModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex justify-center mb-6">
              <div className="w-16 h-16 bg-purple-600/20 rounded-full flex items-center justify-center">
                <Lock className="w-8 h-8 text-purple-400" />
              </div>
            </div>

            <h2 className="text-2xl font-bold text-white mb-4 text-center">Acesso VIP necessário</h2>

            <p className="text-gray-300 text-center mb-6 leading-relaxed">
              Para participar das lives diárias, você precisa se tornar VIP. Mantenha um saldo mínimo de{" "}
              <span className="font-bold text-purple-400">R$ 1.000</span> na corretora e o acesso será liberado
              automaticamente.
            </p>

            {vipStatus && (
              <div className="bg-[#0f1b2e] border border-gray-700 rounded-lg p-4 mb-6">
                <div className="flex justify-between items-center">
                  <span className="text-gray-400 text-sm">Seu saldo atual:</span>
                  <span className="text-white font-bold">
                    R$ {vipStatus.balance.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between items-center mt-2">
                  <span className="text-gray-400 text-sm">Necessário para VIP:</span>
                  <span className="text-purple-400 font-bold">R$ 1.000,00</span>
                </div>
              </div>
            )}

            <div className="flex gap-3">
              <Button
                onClick={() => window.open("https://zyrooption.com/register", "_blank")}
                className="flex-1 bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white"
              >
                Fazer o depósito
              </Button>
              <Button
                onClick={() => setShowVipModal(false)}
                variant="outline"
                className="border-gray-600 text-gray-400 hover:bg-gray-800"
              >
                Fechar
              </Button>
            </div>
          </div>
        </div>
      )}

      {showWaitingModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
          <div className="bg-[#1a2332] rounded-2xl p-8 max-w-md w-full relative shadow-2xl border border-gray-700/50">
            <button
              onClick={() => setShowWaitingModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex justify-center mb-6">
              <div className="w-16 h-16 bg-purple-600/20 rounded-full flex items-center justify-center">
                <Clock className="w-8 h-8 text-purple-400 animate-pulse" />
              </div>
            </div>

            <h2 className="text-2xl font-bold text-white mb-4 text-center">Aguardando Live iniciar</h2>

            <p className="text-gray-300 text-center mb-6 leading-relaxed">
              A live começa às <span className="font-bold text-purple-400">10h15</span> (horário de Brasília). Fique
              nesta tela — atualizamos automaticamente quando o link for publicado.
            </p>

            <div className="bg-[#0f1b2e] border border-purple-600/30 rounded-lg p-6 mb-6 text-center">
              <div className="text-sm text-gray-400 mb-2">Tempo até a próxima live:</div>
              <div className="text-3xl font-bold text-purple-400">{waitingCountdown}</div>
            </div>

            <div className="flex items-center justify-center gap-2 mb-6">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span className="text-sm text-gray-400">Verificando link automaticamente...</span>
            </div>

            {liveState.url && (
              <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4 mb-4 text-center">
                <p className="text-green-400 font-bold mb-3">O link já está disponível!</p>
                <Button
                  onClick={() => {
                    window.open(liveState.url!, "_blank")
                    setShowWaitingModal(false)
                  }}
                  className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white"
                >
                  Entrar agora
                </Button>
              </div>
            )}

            <Button
              onClick={() => setShowWaitingModal(false)}
              variant="outline"
              className="w-full border-gray-600 text-gray-400 hover:bg-gray-800"
            >
              Fechar
            </Button>
          </div>
        </div>
      )}

      {/* Bottom Navigation */}
      <BottomNav />
    </div>
  )
}
