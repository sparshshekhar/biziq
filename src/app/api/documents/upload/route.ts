import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/middleware/auth";
import { query } from "@/lib/db";
import { parseFile } from "@/lib/parser";
import { generateEmbedding, chunkText } from "@/lib/embeddings";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: NextRequest) {
  try {
    const payload = verifyToken(request);
    if (!payload) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const allowedTypes = ["application/pdf", "text/csv"];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: "Only PDF and CSV files are supported" },
        { status: 400 },
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const text = await parseFile(buffer, file.type);

    if (!text.trim()) {
      return NextResponse.json(
        { error: "Could not extract text from file" },
        { status: 400 },
      );
    }

    const docResult = await query(
      `INSERT INTO documents (user_id, name, file_type, s3_key)
       VALUES ($1, $2, $3, $4) RETURNING id`,
      [payload.userId, file.name, file.type, `local/${file.name}`],
    );

    const documentId = docResult.rows[0].id;
    const chunks = chunkText(text);

    console.log(
      `Processing ${chunks.length} chunks for document: ${file.name}`,
    );

    for (let i = 0; i < chunks.length; i++) {
      const embedding = await generateEmbedding(chunks[i]);

      await query(
        `INSERT INTO document_chunks (document_id, user_id, content, embedding, chunk_index)
         VALUES ($1, $2, $3, $4::vector, $5)`,
        [documentId, payload.userId, chunks[i], JSON.stringify(embedding), i],
      );
    }

    return NextResponse.json({
      message: "Document processed successfully",
      documentId,
      chunksCreated: chunks.length,
    });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { error: "Failed to process document" },
      { status: 500 },
    );
  }
}
