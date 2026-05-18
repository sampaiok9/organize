import { type NextRequest, NextResponse } from "next/server"
import { cookies } from "next/headers"
import { createClient } from "@/lib/supabase/server"

export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies()
    const userEmail = cookieStore.get("user_email")?.value?.toLowerCase()

    // Também verificar por query param para casos específicos
    const { searchParams } = new URL(request.url)
    const emailParam = searchParams.get("email")?.toLowerCase()

    const email = emailParam || userEmail

    console.log("[v0] Safety Pro Check - Email:", email, "From Cookie:", !!userEmail, "From Param:", !!emailParam)

    if (!email) {
      console.log("[v0] Safety Pro Check - No email found")
      return NextResponse.json({
        success: true,
        hasSafetyPro: false,
        reason: "no_email",
      })
    }

    const supabase = await createClient()

    const { data, error } = await supabase
      .from("safety_pro_purchases")
      .select("*")
      .eq("email", email)
      .eq("status", "active")
      .limit(1)

    if (error) {
      console.error("[v0] Supabase query error:", error)
      return NextResponse.json({
        success: true,
        hasSafetyPro: false,
        error: "Erro na consulta",
      })
    }

    const hasSafetyPro = data && data.length > 0
    const purchaseRecord = hasSafetyPro ? data[0] : null

    console.log("[v0] Safety Pro Check Result:", { email, hasSafetyPro, recordCount: data?.length || 0 })

    return NextResponse.json(
      {
        success: true,
        hasSafetyPro,
        email,
        purchaseData: hasSafetyPro
          ? {
              purchasedAt: purchaseRecord.purchased_at,
              productName: purchaseRecord.product_name,
            }
          : null,
      },
      {
        headers: {
          'Cache-Control': 'private, max-age=60, stale-while-revalidate=120'
        }
      }
    )
  } catch (error) {
    console.error("[v0] Error checking Safety Pro status:", error)
    return NextResponse.json({
      success: true,
      hasSafetyPro: false,
      error: "Erro ao verificar status",
    })
  }
}

// POST para ativar Safety Pro manualmente (admin)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, adminKey, action } = body

    // Verificar chave de admin
    const validKey = process.env.ADMIN_KEY || "admin123"
    if (adminKey !== validKey) {
      return NextResponse.json({ success: false, error: "Chave de admin inválida" }, { status: 401 })
    }

    if (!email) {
      return NextResponse.json({ success: false, error: "Email não fornecido" }, { status: 400 })
    }

    const normalizedEmail = email.toLowerCase()

    const supabase = await createClient()

    if (action === "activate") {
      const { error } = await supabase.from("safety_pro_purchases").upsert(
        {
          email: normalizedEmail,
          customer_name: "Ativação Manual",
          status: "active",
          product_name: "Safety Pro (Manual)",
          purchased_at: new Date().toISOString(),
        },
        {
          onConflict: "email",
        },
      )

      if (error) {
        console.error("[v0] Supabase error:", error)
        return NextResponse.json({ success: false, error: "Erro ao ativar" }, { status: 500 })
      }

      console.log("[v0] Safety Pro manually activated for:", normalizedEmail)
      return NextResponse.json({
        success: true,
        message: "Safety Pro ativado",
        email: normalizedEmail,
      })
    } else if (action === "deactivate") {
      const { error } = await supabase
        .from("safety_pro_purchases")
        .update({ status: "cancelled" })
        .eq("email", normalizedEmail)

      if (error) {
        console.error("[v0] Supabase error:", error)
        return NextResponse.json({ success: false, error: "Erro ao desativar" }, { status: 500 })
      }

      console.log("[v0] Safety Pro manually deactivated for:", normalizedEmail)
      return NextResponse.json({
        success: true,
        message: "Safety Pro desativado",
        email: normalizedEmail,
      })
    }

    return NextResponse.json({ success: false, error: "Ação inválida" }, { status: 400 })
  } catch (error) {
    console.error("[v0] Error managing Safety Pro:", error)
    return NextResponse.json({ success: false, error: "Erro ao gerenciar Safety Pro" }, { status: 500 })
  }
}
