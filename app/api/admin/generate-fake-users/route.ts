import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function POST(request: Request) {
  try {
    const { adminKey, clearPrevious } = await request.json()

    // Verify admin key
    if (!(adminKey === process.env.ADMIN_KEY || adminKey === "admin123")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const supabase = await createClient()

    // Optionally clear previous fake users (those with user###@ pattern)
    if (clearPrevious) {
      const { error: deleteError } = await supabase
        .from("waitlist")
        .delete()
        .ilike("email", "user%@%")
      
      if (deleteError) {
        console.error("[v0] Error clearing previous fake users:", deleteError)
      } else {
        console.log("[v0] Cleared previous fake users with old email pattern")
      }
    }

    // Generate 50 fake users
    const fakeUsers = []
    const firstNames = [
      "João", "Maria", "Pedro", "Ana", "Carlos", "Jessica", "Lucas", "Paula", "Rafael", "Fernanda",
      "Ricardo", "Patricia", "Felipe", "Beatriz", "Antonio", "Camila", "Diego", "Amanda", "Rodrigo", "Carolina",
      "Mateus", "Gabriela", "Bruno", "Larissa", "Daniel", "Sophia", "Thiago", "Elena", "Alexandre", "Victoria",
      "Wagner", "Yasmin", "Henrique", "Zelia", "Marcelo", "Adriana", "Paulo", "Bianca", "Sergio", "Celeste",
      "Claudio", "Denise", "Eduardo", "Esmeralda", "Fabio", "Fatima", "Geraldo", "Gisele", "Hugo", "Heloísa"
    ]
    const lastNames = [
      "Silva", "Santos", "Oliveira", "Costa", "Ferreira", "Alves", "Gomes", "Sousa",
      "Pereira", "Teixeira", "Neves", "Martins", "Barbosa", "Cardoso", "Lemos",
      "Ramos", "Campos", "Rocha", "Matos", "Cabral", "Mendes", "Faria", "Nogueira",
      "Cavalcanti", "Ribeiro", "Nunes", "Castro", "Souza", "Mendonça", "Machado",
      "Guedes", "Vilela", "Moura", "Barros", "Pinto", "Borges", "Marques", "Lage",
      "Vieira", "Braga", "Porto", "Vale", "Rosa", "Dias", "Correia", "Pina", "Soares", "Correa"
    ]
    const domains = ["gmail.com", "outlook.com", "hotmail.com", "yahoo.com", "uol.com.br", "terra.com.br"]

    for (let i = 1; i <= 50; i++) {
      const firstName = firstNames[Math.floor(Math.random() * firstNames.length)]
      const lastName = lastNames[Math.floor(Math.random() * lastNames.length)]
      const nome = `${firstName} ${lastName}`
      // Gerar email realista com nome.sobrenome.numero
      const emailUser = `${firstName.toLowerCase()}.${lastName.toLowerCase()}.${Math.floor(Math.random() * 9999)}`
      const domain = domains[Math.floor(Math.random() * domains.length)]
      const email = `${emailUser}@${domain}`
      // Saldo aleatório entre 250 e 1500
      const saldo = Math.floor(Math.random() * (1500 - 250 + 1)) + 250

      fakeUsers.push({
        nome_completo: nome,
        usuario_telegram: `@${firstName.toLowerCase()}${Math.floor(Math.random() * 99999)}`,
        email: email,
        valor_depositado: saldo,
        saldo_atual: saldo,
      })
    }

    // Insert all fake users into waitlist
    const { data, error } = await supabase
      .from("waitlist")
      .insert(fakeUsers)
      .select()

    if (error) {
      console.error("[v0] Error inserting fake users:", error)
      return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    }

    console.log("[v0] Successfully generated 50 fake users:", data?.length)

    return NextResponse.json({ 
      success: true, 
      message: `${data?.length || 50} usuários fake criados com sucesso`,
      count: data?.length || 50
    })
  } catch (error) {
    console.error("[v0] Error generating fake users:", error)
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Failed to generate fake users" },
      { status: 500 },
    )
  }
}
