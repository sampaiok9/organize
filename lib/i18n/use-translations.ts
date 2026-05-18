"use client"

import { useLanguage } from "./context"
import { getTranslation, type TranslationKey } from "./translations"

export function useTranslations() {
  const { language } = useLanguage()

  const t = (key: TranslationKey): string => {
    return getTranslation(language, key)
  }

  return { t, language }
}
