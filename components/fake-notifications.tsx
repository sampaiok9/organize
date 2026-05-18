"use client"

import { useState, useEffect } from "react"
import { CheckCircle } from "lucide-react"
import { usePathname } from "next/navigation"

const names = [
  "João Silva",
  "Maria Santos",
  "Pedro Costa",
  "Ana Oliveira",
  "Carlos Ferreira",
  "Lucia Pereira",
  "Rafael Lima",
  "Camila Souza",
  "Bruno Alves",
  "Fernanda Rocha",
  "Diego Martins",
  "Juliana Barbosa",
  "Thiago Mendes",
  "Beatriz Castro",
  "Gabriel Dias",
  "Larissa Gomes",
  "Rodrigo Cardoso",
  "Vanessa Ribeiro",
  "Felipe Nascimento",
  "Isabela Moura",
]

export default function FakeNotifications() {
  const pathname = usePathname()

  const [notification, setNotification] = useState<{
    name: string
    amount: string
    id: number
  } | null>(null)

  useEffect(() => {
    if (pathname === "/token") {
      return
    }

    const showNotification = () => {
      const randomName = names[Math.floor(Math.random() * names.length)]
      const randomAmount = (Math.random() * 500 + 50).toFixed(2) // $50 to $550
      const id = Date.now()

      setNotification({
        name: randomName,
        amount: randomAmount,
        id,
      })

      // Hide notification after 4-6 seconds
      const hideTimeout = setTimeout(
        () => {
          setNotification(null)
        },
        Math.random() * 2000 + 4000,
      ) // 4-6 seconds

      return hideTimeout
    }

    const scheduleNext = () => {
      const interval = 40000 // 40 seconds
      return setTimeout(() => {
        showNotification()
        scheduleNext()
      }, interval)
    }

    // Initial notification after 3 seconds
    const initialTimeout = setTimeout(() => {
      showNotification()
      scheduleNext()
    }, 3000)

    return () => {
      clearTimeout(initialTimeout)
    }
  }, [pathname])

  if (pathname === "/token" || !notification) return null

  return (
    <div className="fixed bottom-24 md:bottom-28 lg:bottom-28 left-6 z-50 animate-in fade-in slide-in-from-left-5 duration-500">
      <div className="bg-gradient-to-br from-emerald-500 via-green-500 to-green-600 text-white px-3 py-2 rounded-lg shadow-xl shadow-green-900/50 border border-green-400/40 flex items-center gap-2.5 max-w-xs backdrop-blur-sm">
        <div className="flex-shrink-0">
          <div className="flex items-center justify-center w-6 h-6 rounded-full bg-white/20 border border-white/30">
            <CheckCircle className="h-4 w-4 text-white" />
          </div>
        </div>
        <div className="flex flex-col gap-0.5">
          <span className="text-xs font-bold text-white/95">{notification.name}</span>
          <span className="text-xs text-green-100/90">+R$ {notification.amount}</span>
        </div>
      </div>
    </div>
  )
}
