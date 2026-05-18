import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    console.log("[v0] PerfectPay Webhook received:", JSON.stringify(body, null, 2))

    const saleStatus = body.sale_status_enum
    const customerEmail = body.customer?.email?.toLowerCase()
    const customerName = body.customer?.full_name || body.customer?.name
    const transactionId = body.sale_code || body.transaction_code
    const productCode = body.product?.code
    const productName = body.product?.name
    const amount = body.sale_amount || body.product?.price

    console.log("[v0] Webhook data:", {
      saleStatus,
      customerEmail,
      customerName,
      transactionId,
      productName,
    })

    // Verificar se é Safety Pro
    const isSafetyPro = productName?.toLowerCase().includes("safety") || productCode?.toLowerCase().includes("safety")

    if (!isSafetyPro) {
      return NextResponse.json({
        success: true,
        message: "Produto não é Safety Pro, ignorando",
      })
    }

    if (!customerEmail) {
      return NextResponse.json(
        {
          success: false,
          error: "Email do cliente não encontrado",
        },
        { status: 400 },
      )
    }

    const supabase = await createClient()

    // Verificar se é uma venda aprovada (sale_status_enum: 2 ou 10)
    const isApproved = saleStatus === 2 || saleStatus === 10

    if (isApproved) {
      const { data, error } = await supabase
        .from("safety_pro_purchases")
        .upsert(
          {
            email: customerEmail,
            customer_name: customerName,
            transaction_id: transactionId,
            product_name: productName || "Safety Pro",
            amount: amount,
            status: "active",
            purchased_at: new Date().toISOString(),
            perfectpay_data: body,
          },
          {
            onConflict: "email",
          },
        )
        .select()

      if (error) {
        console.error("[v0] Supabase error:", error)
        return NextResponse.json(
          {
            success: false,
            error: "Erro ao salvar no banco de dados",
          },
          { status: 500 },
        )
      }

      console.log("[v0] Safety Pro activated for:", customerEmail)

      return NextResponse.json({
        success: true,
        message: "Safety Pro ativado com sucesso",
        email: customerEmail,
      })
    }

    // Verificar se é reembolso ou cancelamento (6, 7)
    const isCancelled = saleStatus === 6 || saleStatus === 7

    if (isCancelled) {
      const { error } = await supabase
        .from("safety_pro_purchases")
        .update({
          status: "refunded",
          perfectpay_data: body,
        })
        .eq("email", customerEmail)

      if (error) {
        console.error("[v0] Supabase error on refund:", error)
      }

      console.log("[v0] Safety Pro refunded for:", customerEmail)

      return NextResponse.json({
        success: true,
        message: "Safety Pro desativado (reembolso)",
        email: customerEmail,
      })
    }

    return NextResponse.json({
      success: true,
      message: "Webhook recebido",
    })
  } catch (error) {
    console.error("[v0] PerfectPay Webhook error:", error)
    return NextResponse.json({ success: false, error: "Erro ao processar webhook" }, { status: 500 })
  }
}

// GET para verificar status do Safety Pro de um usuário
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const email = searchParams.get("email")?.toLowerCase()

  if (!email) {
    return NextResponse.json({ success: false, error: "Email não fornecido" }, { status: 400 })
  }

  try {
    const supabase = await createClient()

    const { data, error } = await supabase
      .from("safety_pro_purchases")
      .select("*")
      .eq("email", email)
      .eq("status", "active")
      .single()

    const hasSafetyPro = !error && data !== null

    return NextResponse.json({
      success: true,
      hasSafetyPro,
      email,
    })
  } catch (error) {
    return NextResponse.json({
      success: true,
      hasSafetyPro: false,
      email,
    })
  }
}
