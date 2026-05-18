import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function POST(request: Request) {
  try {
    const { adminKey } = await request.json()

    // Verify admin key
    if (adminKey !== process.env.ADMIN_KEY) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const supabase = await createClient()

    // Create table if it doesn't exist
    const { error: createError } = await supabase.rpc("exec_sql", {
      sql: `
        CREATE TABLE IF NOT EXISTS waitlist (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          nome_completo TEXT NOT NULL,
          usuario_telegram TEXT NOT NULL,
          email TEXT NOT NULL,
          valor_depositado DECIMAL(10, 2) NOT NULL,
          saldo_atual DECIMAL(10, 2) NOT NULL,
          created_at TIMESTAMPTZ DEFAULT NOW()
        );

        ALTER TABLE waitlist ENABLE ROW LEVEL SECURITY;

        DROP POLICY IF EXISTS "Enable read access for authenticated users" ON waitlist;
        CREATE POLICY "Enable read access for authenticated users" ON waitlist
          FOR SELECT USING (true);

        DROP POLICY IF EXISTS "Enable insert for authenticated users" ON waitlist;
        CREATE POLICY "Enable insert for authenticated users" ON waitlist
          FOR INSERT WITH CHECK (true);
      `,
    })

    if (createError) {
      console.error("Error creating table:", createError)
      return NextResponse.json({ success: false, error: createError.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, message: "Table created successfully" })
  } catch (error) {
    console.error("Error initializing database:", error)
    return NextResponse.json({ success: false, error: "Failed to initialize database" }, { status: 500 })
  }
}
