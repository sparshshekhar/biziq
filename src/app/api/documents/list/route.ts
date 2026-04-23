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
      `SELECT id, name, file_type, created_at,
        (SELECT COUNT(*) FROM document_chunks WHERE document_id = documents.id) as chunk_count
       FROM documents
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [payload.userId],
    );

    return NextResponse.json({ documents: result.rows });
  } catch (error) {
    console.error("List documents error:", error);
    return NextResponse.json(
      { error: "Failed to fetch documents" },
      { status: 500 },
    );
  }
}
