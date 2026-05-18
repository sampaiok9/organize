'use client'

import { memo } from 'react'
import { useLazyImage } from '@/hooks/use-lazy-image'
import { cn } from '@/lib/utils'

interface LazyImageProps {
  src: string
  alt: string
  placeholder?: string
  className?: string
  width?: number
  height?: number
  onLoad?: () => void
}

const LazyImageComponent = ({
  src,
  alt,
  placeholder,
  className,
  width,
  height,
  onLoad,
}: LazyImageProps) => {
  const { ref, imageSrc, isLoading, error } = useLazyImage({
    src,
    placeholder,
    threshold: 0.1,
  })

  return (
    <img
      ref={ref}
      src={imageSrc}
      alt={alt}
      className={cn(
        'transition-opacity duration-300',
        isLoading && 'opacity-50 blur-sm',
        !isLoading && 'opacity-100',
        error && 'opacity-50',
        className
      )}
      width={width}
      height={height}
      onLoad={onLoad}
      loading="lazy"
      decoding="async"
    />
  )
}

export const LazyImage = memo(LazyImageComponent)
