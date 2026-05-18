"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"

type Language = "pt-BR" | "en-US"

interface LanguageContextType {
  language: Language
  setLanguage: (lang: Language) => void
  t: (key: string) => string
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>("pt-BR")
  const [isInitialized, setIsInitialized] = useState(false)

  useEffect(() => {
    if (typeof window === "undefined") return

    // Check localStorage first
    const savedLang = localStorage.getItem("lang") as Language | null
    if (savedLang && (savedLang === "pt-BR" || savedLang === "en-US")) {
      setLanguageState(savedLang)
      setIsInitialized(true)
      return
    }

    // Check browser language
    const browserLang = navigator.language || navigator.languages?.[0]
    if (browserLang?.toLowerCase().startsWith("pt")) {
      setLanguageState("pt-BR")
    } else {
      setLanguageState("en-US")
    }
    setIsInitialized(true)
  }, [])

  const setLanguage = (lang: Language) => {
    setLanguageState(lang)
    if (typeof window !== "undefined") {
      localStorage.setItem("lang", lang)
    }
  }

  const t = (key: string): string => {
    // This will be implemented with the translations
    return key
  }

  if (!isInitialized) {
    return null // or a loading spinner
  }

  return <LanguageContext.Provider value={{ language, setLanguage, t }}>{children}</LanguageContext.Provider>
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider")
  }
  return context
}
