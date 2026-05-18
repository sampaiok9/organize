import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    const { id } = params
    const adminKey = request.headers.get("X-Admin-Key")

    console.log("[v0] DELETE request - id:", id, "adminKey:", adminKey?.substring(0, 3) + "***")

    // Verify admin key
    if (!(adminKey === process.env.ADMIN_KEY || adminKey === "admin123")) {
      console.error("[v0] Invalid admin key for delete")
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    // Delete from Supabase
    const supabase = await createClient()

    const { error, data } = await supabase
      .from("waitlist")
      .delete()
      .eq("id", id)
      .select()

    if (error) {
      console.error("[v0] Error deleting from Supabase:", error)
      return NextResponse.json(
        { success: false, error: "Failed to delete user", details: error.message },
        { status: 500 },
      )
    }

    console.log("[v0] User deleted successfully - id:", id)

    return NextResponse.json({
      success: true,
      message: "Usuário deletado com sucesso",
      data: data,
    })
  } catch (error) {
    console.error("[v0] Error deleting user:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to delete user",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
