import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

interface WaitlistEntry {
  nomeCompleto: string
  usuarioTelegram: string
  email: string
  valorDepositado: string
  saldo: number
}

export async function POST(request: Request) {
  try {
    const data: WaitlistEntry = await request.json()

    console.log("[v0] Received waitlist data:", data)

    if (!data.nomeCompleto || !data.usuarioTelegram || !data.email || !data.saldo) {
      console.error("[v0] Missing required fields:", {
        hasNome: !!data.nomeCompleto,
        hasUsuario: !!data.usuarioTelegram,
        hasEmail: !!data.email,
        hasSaldo: !!data.saldo,
      })
      return NextResponse.json({ success: false, error: "Missing required fields" }, { status: 400 })
    }

    // Save to Supabase
    const supabase = await createClient()

    const valorDepositadoNumerico = Number.parseFloat(data.valorDepositado.replace(/[^\d,]/g, "").replace(",", "."))

    console.log("[v0] Inserting into Supabase waitlist table:", {
      nome_completo: data.nomeCompleto,
      usuario_telegram: data.usuarioTelegram,
      email: data.email,
      valor_depositado: valorDepositadoNumerico,
      saldo_atual: data.saldo,
    })

    const { data: insertedData, error } = await supabase
      .from("waitlist")
      .insert({
        nome_completo: data.nomeCompleto,
        usuario_telegram: data.usuarioTelegram,
        email: data.email,
        valor_depositado: valorDepositadoNumerico,
        saldo_atual: data.saldo,
      })
      .select()

    if (error) {
      console.error("[v0] Error saving to Supabase:", error)
      return NextResponse.json({ success: false, error: error.message || "Failed to save entry" }, { status: 500 })
    }

    console.log("[v0] Successfully saved to Supabase:", insertedData)
    
    // Verify the insert worked by querying total count
    const { count: totalCount } = await supabase
      .from("waitlist")
      .select("*", { count: "exact", head: true })
    
    console.log("[v0] Total waitlist records after insert:", totalCount)

    return NextResponse.json({ success: true, data: insertedData })
  } catch (error) {
    console.error("[v0] Error saving waitlist entry:", error)
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Failed to save entry" },
      { status: 500 },
    )
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const adminKey = searchParams.get("adminKey")

    // Verify admin key - same logic as admin/validate endpoint
    if (!(adminKey === process.env.ADMIN_KEY || adminKey === "admin123")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Fetch from Supabase instead of Google Sheets
    const supabase = await createClient()

    const { data, error } = await supabase.from("waitlist").select("*").order("created_at", { ascending: false })

    if (error) {
      console.error("Error fetching from Supabase:", error)
      return NextResponse.json({ success: false, error: "Failed to fetch waitlist" }, { status: 500 })
    }

    // Format data for frontend
    const entries = data.map((row) => ({
      dataSubmissao: new Date(row.created_at).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" }),
      nomeCompleto: row.nome_completo,
      usuarioTelegram: row.usuario_telegram,
      email: row.email,
      valorDepositado: `R$ ${row.valor_depositado.toFixed(2)}`,
      saldo: `R$ ${row.saldo_atual.toFixed(2)}`,
    }))

    return NextResponse.json({ success: true, data: entries })
  } catch (error) {
    console.error("Error fetching waitlist:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch waitlist" }, { status: 500 })
  }
}
