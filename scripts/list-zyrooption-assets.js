// Script para listar ativos disponíveis da ZyroOption
const API_BASE = "https://zyrooption.com/api/bot"

async function listAssets() {
  try {
    console.log("[v0] Buscando ativos da ZyroOption...")
    
    const response = await fetch(`${API_BASE}/assets`)
    
    if (!response.ok) {
      console.error(`[v0] Erro: ${response.status} - ${response.statusText}`)
      return
    }
    
    const data = await response.json()
    console.log("[v0] Ativos disponíveis na ZyroOption:\n")
    
    if (data.assets && Array.isArray(data.assets)) {
      console.log(`Total de ativos: ${data.assets.length}\n`)
      
      data.assets.forEach((asset, index) => {
        console.log(`${index + 1}. ${asset.symbol}`)
        console.log(`   Payout: ${asset.payout}%`)
        console.log(`   Ativo: ${asset.is_active ? 'Sim ✓' : 'Não ✗'}`)
        console.log('')
      })
      
      // Separar ativos OTC e não-OTC
      const otcAssets = data.assets.filter(a => a.symbol.includes('OTC'))
      const normalAssets = data.assets.filter(a => !a.symbol.includes('OTC'))
      
      console.log("\n=== RESUMO ===")
      console.log(`Ativos OTC: ${otcAssets.length}`)
      otcAssets.forEach(a => console.log(`  - ${a.symbol}`))
      
      console.log(`\nAtivos Normais: ${normalAssets.length}`)
      normalAssets.forEach(a => console.log(`  - ${a.symbol}`))
    } else {
      console.log("[v0] Formato inesperado:", data)
    }
  } catch (error) {
    console.error("[v0] Erro ao buscar ativos:", error.message)
  }
}

listAssets()
