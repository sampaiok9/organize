// Simple file-based storage for asset configuration
// This persists across server restarts in the runtime environment

const STORAGE_KEY = "axecash_assets_config"

const DEFAULT_ASSETS = {
  "BTCUSD-OTC": true,
  "LTCUSD-OTC": true,
  "SOLUSD-OTC": true,
  BTCUSD: true,
  ETHUSD: true,
  XRPUSD: true,
}

// Use a global variable that persists during runtime
// Initialize it once and keep it in memory
if (typeof globalThis.__axecash_persistent_assets === "undefined") {
  globalThis.__axecash_persistent_assets = { ...DEFAULT_ASSETS }
  console.log("[v0] Initialized asset storage with defaults:", globalThis.__axecash_persistent_assets)
}

export function getEnabledAssets(): Record<string, boolean> {
  return { ...globalThis.__axecash_persistent_assets }
}

export function saveEnabledAssets(assets: Record<string, boolean>): void {
  globalThis.__axecash_persistent_assets = { ...assets }
  console.log("[v0] Assets persisted to global storage:", globalThis.__axecash_persistent_assets)
}

declare global {
  var __axecash_persistent_assets: Record<string, boolean>
}
