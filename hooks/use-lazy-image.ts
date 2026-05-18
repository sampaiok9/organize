'use client'

import { useEffect, useState, useRef, useCallback } from 'react'

interface UseLazyImageProps {
  src: string
  placeholder?: string
  threshold?: number
}

export const useLazyImage = ({ src, placeholder = '', threshold = 0.1 }: UseLazyImageProps) => {
  const [imageSrc, setImageSrc] = useState(placeholder)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(false)
  const ref = useRef<HTMLImageElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          const img = new Image()
          img.onload = () => {
            setImageSrc(src)
            setIsLoading(false)
          }
          img.onerror = () => {
            setError(true)
            setIsLoading(false)
          }
          img.src = src

          if (ref.current) {
            observer.unobserve(ref.current)
          }
        }
      },
      { threshold }
    )

    if (ref.current) {
      observer.observe(ref.current)
    }

    return () => {
      observer.disconnect()
    }
  }, [src, threshold])

  return { ref, imageSrc, isLoading, error }
}
