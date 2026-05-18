"use client"

import { useState, useRef, useEffect } from "react"
import { useLanguage } from "@/lib/i18n/context"
import { Globe } from "lucide-react"
import Image from "next/image"

export function LanguageSelector() {
  const { language, setLanguage } = useLanguage()
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const languages = [
    {
      code: "pt-BR" as const,
      label: "PT-BR",
      flagImage: "/images/flag-brazil.jpg",
      flagAlt: "BR",
      ariaLabel: "Mudar para Português (Brasil)",
    },
    {
      code: "en-US" as const,
      label: "EN-US",
      flagImage: "/images/flag-usa.jpg",
      flagAlt: "US",
      ariaLabel: "Switch to English (United States)",
    },
  ]

  const currentLanguage = languages.find((lang) => lang.code === language)

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 rounded-lg bg-gray-800/50 hover:bg-gray-700/50 border border-gray-700/50 transition-colors"
        aria-label="Select language"
      >
        <Globe className="w-4 h-4 text-gray-300" />

        <span className="text-sm font-medium text-gray-300">{currentLanguage?.label}</span>
      </button>

      {isOpen && (
        <div className="absolute top-full right-0 mt-2 bg-gray-800 border border-gray-700 rounded-lg shadow-xl overflow-hidden z-50 min-w-[140px]">
          {languages.map((lang) => (
            <button
              key={lang.code}
              onClick={() => {
                setLanguage(lang.code)
                setIsOpen(false)
              }}
              aria-label={lang.ariaLabel}
              className={`w-full flex items-center gap-2 px-4 py-3 hover:bg-gray-700 hover:opacity-90 focus:ring-2 focus:ring-white/20 focus:outline-none transition-all ${
                language === lang.code ? "bg-gray-700/50" : ""
              }`}
            >
              <div className="relative w-6 h-6 rounded-full border-[0.5px] border-white/5 shadow overflow-hidden flex-shrink-0">
                <Image
                  src={lang.flagImage || "/placeholder.svg"}
                  alt={lang.flagAlt}
                  width={24}
                  height={24}
                  className="object-cover"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement
                    target.style.display = "none"
                    const parent = target.parentElement
                    if (parent) {
                      parent.innerHTML = `<span class="flex items-center justify-center w-full h-full text-xs font-bold text-white bg-gray-600">${lang.flagAlt}</span>`
                    }
                  }}
                />
              </div>
              <span className="text-sm font-medium text-white">{lang.label}</span>
              {language === lang.code && <span className="ml-auto text-green-400">✓</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
