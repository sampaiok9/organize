const TOKEN =
  "eyJhbGciOiJIUzI1NiJ9.eyJ1c2VySWQiOjEsImVtYWlsIjoic2FtcGFrOUBnbWFpbC5jb20iLCJpYXQiOjE3NzczOTIzNDYsImV4cCI6MTc3OTk4NDM0Nn0.8yd0jjbDoDIxto5zekfG-C0g3xbKJutlmxIdPbqRT7s"

const res = await fetch("https://zyrooption.com/api/bot/assets", {
  headers: {
    "Content-Type": "application/json",
    Authorization: `Bearer ${TOKEN}`,
  },
  cache: "no-store",
})

console.log("Status:", res.status)
const text = await res.text()
console.log("Body:", text)

try {
  const data = JSON.parse(text)
  if (data.assets && Array.isArray(data.assets)) {
    console.log("\n=== ATIVOS DISPONÍVEIS ===")
    console.log("Total:", data.assets.length)
    const otc = data.assets.filter((a) => /OTC/i.test(a.symbol))
    const open = data.assets.filter((a) => !/OTC/i.test(a.symbol))
    console.log("\n--- OTC (" + otc.length + ") ---")
    otc.forEach((a) => console.log(`  ${a.symbol}  payout=${a.payout}%  active=${a.is_active}`))
    console.log("\n--- Mercado Aberto (" + open.length + ") ---")
    open.forEach((a) => console.log(`  ${a.symbol}  payout=${a.payout}%  active=${a.is_active}`))
  }
} catch (e) {
  console.log("Parse error:", e.message)
}
