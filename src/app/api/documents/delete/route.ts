import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/middleware/auth";
import { query } from "@/lib/db";

export async function DELETE(request: NextRequest) {
  try {
    const payload = verifyToken(request);
    if (!payload) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { documentId } = await request.json();

    if (!documentId) {
      return NextResponse.json(
        { error: "Document ID required" },
        { status: 400 },
      );
    }

    const check = await query(
      "SELECT id FROM documents WHERE id = $1 AND user_id = $2",
      [documentId, payload.userId],
    );

    if (check.rows.length === 0) {
      return NextResponse.json(
        { error: "Document not found" },
        { status: 404 },
      );
    }

    await query("DELETE FROM documents WHERE id = $1", [documentId]);

    return NextResponse.json({ message: "Document deleted successfully" });
  } catch (error) {
    console.error("Delete error:", error);
    return NextResponse.json(
      { error: "Failed to delete document" },
      { status: 500 },
    );
  }
}
