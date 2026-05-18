'use client'

import { useEffect, useRef } from 'react'
import { RealtimeChannel } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

/**
 * Hook para sincronização em tempo real de restrições de ativos
 * Monitora mudanças na tabela waitlist e notifica alterações
 */
export function useRealtimeRestrictions(onRestrictionChange?: (data: any) => void) {
  const channelRef = useRef<RealtimeChannel | null>(null)

  useEffect(() => {
    if (!supabaseUrl || !supabaseAnonKey) {
      console.log('[v0] Supabase credentials not available for realtime')
      return
    }

    try {
      // Importar Supabase dinamicamente para evitar problemas no servidor
      import('@supabase/supabase-js').then(({ createClient }) => {
        const supabase = createClient(supabaseUrl, supabaseAnonKey)

        // Criar canal para escutar mudanças na tabela waitlist
        const channel = supabase
          .channel('waitlist-changes')
          .on(
            'postgres_changes',
            {
              event: '*', // Escuta INSERT, UPDATE, DELETE
              schema: 'public',
              table: 'waitlist',
              filter: 'otc_enabled=neq.null', // Apenas registros com restrições
            },
            (payload) => {
              console.log('[v0] Realtime update received:', payload)

              if (onRestrictionChange) {
                onRestrictionChange({
                  event: payload.eventType,
                  data: payload.new || payload.old,
                  timestamp: new Date().toISOString(),
                })
              }
            }
          )
          .subscribe((status) => {
            console.log('[v0] Realtime channel status:', status)
          })

        channelRef.current = channel

        return () => {
          // Cleanup ao desmontar
          if (channelRef.current) {
            supabase.removeChannel(channelRef.current)
          }
        }
      })
    } catch (error) {
      console.error('[v0] Error setting up realtime:', error)
    }
  }, [onRestrictionChange])

  const unsubscribe = () => {
    if (channelRef.current) {
      channelRef.current.unsubscribe()
      console.log('[v0] Realtime channel unsubscribed')
    }
  }

  return { unsubscribe }
}
