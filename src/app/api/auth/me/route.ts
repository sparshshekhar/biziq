import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/middleware/auth";
import { query } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const payload = verifyToken(request);

    if (!payload) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const result = await query(
      "SELECT id, name, email, created_at FROM users WHERE id = $1",
      [payload.userId],
    );

    if (result.rows.length === 0) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ user: result.rows[0] });
  } catch (error) {
    console.error("Me error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
