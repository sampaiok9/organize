import { type NextRequest, NextResponse } from 'next/server'
import { RivoxBrokerClient } from '@/lib/brokerClient'

export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get('Authorization')?.replace('Bearer ', '')

    if (!token) {
      console.log('[v0] No token provided to /api/available-assets')
      return NextResponse.json(
        { error: 'Token não fornecido' },
        { status: 401 }
      )
    }

    console.log('[v0] Fetching available assets from ZyroOption broker...')

    // Create broker client with the current token
    const client = new RivoxBrokerClient(token)

    // Get filtered assets from the broker (respecting user restrictions)
    const filteredAssets = await client.getFilteredAssets()

    console.log('[v0] Available assets from ZyroOption:', filteredAssets.map((a) => a.symbol))

    // Transform to format expected by frontend.
    // OTC detection: API returns `category: "otc"` for OTC assets, but the symbol
    // also has the "-OTC" suffix. We check both to be safe.
    const transformedAssets = filteredAssets.map((asset: any) => {
      const symbol = String(asset.symbol || '')
      const category = String(asset.category || '').toLowerCase()
      const isOTC = category === 'otc' || /-OTC$/i.test(symbol) || /_OTC$/i.test(symbol)
      return {
        value: symbol,
        label: `${symbol}${isOTC ? ' (OTC)' : ''}`,
        symbol,
        isOTC,
        payout: asset.payout || 0,
        category: asset.category || '',
      }
    })

    return NextResponse.json(
      {
        success: true,
        assets: transformedAssets,
        count: transformedAssets.length,
      },
      {
        headers: {
          'Cache-Control': 'private, max-age=300, stale-while-revalidate=600',
        },
      }
    )
  } catch (error) {
    console.error('[v0] Error fetching available assets:', error)
    return NextResponse.json(
      {
        error: 'Erro ao buscar ativos disponíveis',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}
