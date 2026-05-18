import { type NextRequest, NextResponse } from "next/server"
import { getEnabledAssets, saveEnabledAssets } from "@/lib/assetStorage"

// Using a simple in-memory store with file-based persistence simulation
// In production, this should use a database or Edge Config

const STORAGE_KEY = "axecash_enabled_assets"

// Default assets configuration
const DEFAULT_ASSETS = {
  BTCUSD: true,
  ETHUSD: true,
  XRPUSD: true,
  "BTCUSD-OTC": true,
  "LTCUSD-OTC": true,
  "SOLUSD-OTC": true,
}

export async function GET() {
  const enabledAssets = getEnabledAssets()
  console.log("[v0] GET /api/admin/assets - Returning:", enabledAssets)
  return NextResponse.json(enabledAssets)
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { adminKey, symbol, enabled, enabledAssets: newAssets } = body

    console.log("[v0] POST /api/admin/assets - Received:", {
      adminKeyLength: adminKey?.length,
      symbol,
      enabled,
      hasNewAssets: !!newAssets,
    })

    const validAdminKey = process.env.ADMIN_KEY || "admin123"
    if (adminKey !== validAdminKey) {
      console.log("[v0] Invalid admin key")
      return NextResponse.json({ error: "Chave de admin inválida" }, { status: 401 })
    }

    let updatedAssets: Record<string, boolean>

    if (symbol && typeof enabled === "boolean") {
      const currentAssets = getEnabledAssets()
      updatedAssets = {
        ...currentAssets,
        [symbol]: enabled,
      }
    } else if (newAssets) {
      updatedAssets = newAssets
    } else {
      return NextResponse.json({ error: "Dados inválidos" }, { status: 400 })
    }

    saveEnabledAssets(updatedAssets)

    console.log("[v0] Assets updated successfully")

    return NextResponse.json({ success: true, enabledAssets: updatedAssets })
  } catch (error) {
    console.error("[v0] Error updating assets:", error)
    return NextResponse.json({ error: "Erro ao atualizar ativos" }, { status: 500 })
  }
}

// TypeScript global augmentation
declare global {
  var __axecash_assets: Record<string, boolean> | undefined
}
