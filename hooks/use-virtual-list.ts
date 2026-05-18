'use client'

import { useState, useCallback, useRef, useEffect } from 'react'

interface UseVirtualListProps<T> {
  items: T[]
  itemHeight: number
  containerHeight: number
  overscan?: number
}

interface VirtualListState {
  startIndex: number
  endIndex: number
  offsetY: number
}

export const useVirtualList = <T,>({
  items,
  itemHeight,
  containerHeight,
  overscan = 3,
}: UseVirtualListProps<T>) => {
  const [state, setState] = useState<VirtualListState>({
    startIndex: 0,
    endIndex: Math.ceil(containerHeight / itemHeight) + overscan,
    offsetY: 0,
  })

  const containerRef = useRef<HTMLDivElement>(null)

  const handleScroll = useCallback(() => {
    if (!containerRef.current) return

    const scrollTop = containerRef.current.scrollTop
    const startIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan)
    const endIndex = Math.min(
      items.length,
      Math.ceil((scrollTop + containerHeight) / itemHeight) + overscan
    )

    setState({
      startIndex,
      endIndex,
      offsetY: startIndex * itemHeight,
    })
  }, [items.length, itemHeight, containerHeight, overscan])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    container.addEventListener('scroll', handleScroll, { passive: true })
    return () => container.removeEventListener('scroll', handleScroll)
  }, [handleScroll])

  const visibleItems = items.slice(state.startIndex, state.endIndex)
  const totalHeight = items.length * itemHeight
  const offsetY = state.offsetY

  return {
    ref: containerRef,
    visibleItems,
    startIndex: state.startIndex,
    offsetY,
    totalHeight,
  }
}
