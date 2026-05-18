"use client"

import React from "react"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { GraduationCap, Bot, BarChart3, Rocket, Bell } from "lucide-react"
import { cn } from "@/lib/utils"

interface NavItem {
  href: string
  label: string
  icon: React.ReactNode
}

export function BottomNav() {
  const pathname = usePathname()

  const navItems: NavItem[] = [
    {
      href: "/area-de-membros",
      label: "Treinamento",
      icon: <GraduationCap className="w-6 h-6" strokeWidth={1.5} />,
    },
    {
      href: "/bots",
      label: "Operar",
      icon: <Bot className="w-6 h-6" strokeWidth={1.5} />,
    },
    {
      href: "/gerenciamento",
      label: "Gerenciamento",
      icon: <BarChart3 className="w-6 h-6" strokeWidth={1.5} />,
    },
    {
      href: "/formulario",
      label: "Alavancagem",
      icon: <Rocket className="w-6 h-6" strokeWidth={1.5} />,
    },
    {
      href: "/sinais",
      label: "Sinais",
      icon: <Bell className="w-6 h-6" strokeWidth={1.5} />,
    },
  ]

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 lg:hidden">
      <div className="bg-[#131B2E] border-t border-gray-800/50">
        <div className="flex items-center justify-around py-3 px-2">
          {navItems.map((item) => {
            const isActive = pathname === item.href
            
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center gap-1 px-3 py-1 rounded-lg transition-colors min-w-[60px]",
                  isActive
                    ? "text-white"
                    : "text-gray-400 hover:text-gray-200"
                )}
              >
                <div className={cn(
                  "transition-colors",
                  isActive ? "text-white" : "text-gray-400"
                )}>
                  {item.icon}
                </div>
                <span className={cn(
                  "text-[11px] font-medium",
                  isActive ? "text-white" : "text-gray-400"
                )}>
                  {item.label}
                </span>
              </Link>
            )
          })}
        </div>
      </div>
      {/* Safe area padding for iOS devices */}
      <div className="bg-[#131B2E] h-[env(safe-area-inset-bottom)]" />
    </nav>
  )
}
