import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/middleware/auth";
import { semanticSearch } from "@/lib/search";
import { askGroq } from "@/lib/groq";
import { query } from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    const payload = verifyToken(request);
    if (!payload) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { message, history } = await request.json();

    if (!message) {
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400 },
      );
    }

    const relevantChunks = await semanticSearch(message, payload.userId, 5);

    if (relevantChunks.length === 0) {
      return NextResponse.json({
        answer:
          "I couldn't find any relevant information in your documents. Please upload some documents first.",
        sources: [],
      });
    }

    const context = relevantChunks
      .map(
        (chunk, i) =>
          `[Source ${i + 1} - ${chunk.documentName}]:\n${chunk.content}`,
      )
      .join("\n\n");

    const sources = relevantChunks.map((c) => c.documentName);

    const systemPrompt = `You are BizIQ, an AI business intelligence assistant.
You help users understand their business data by answering questions based on their uploaded documents.

Here is the relevant context from the user's documents:
${context}

Instructions:
- Answer based ONLY on the provided context
- Be specific and cite which document the information comes from
- If the context doesn't contain enough info to answer, say so clearly
- Format numbers clearly (use commas for thousands)
- Keep answers concise but complete`;

    const answer = await askGroq(systemPrompt, message, history);

    await query(
      "INSERT INTO chat_messages (user_id, role, content) VALUES ($1, $2, $3)",
      [payload.userId, "user", message],
    );
    await query(
      "INSERT INTO chat_messages (user_id, role, content) VALUES ($1, $2, $3)",
      [payload.userId, "assistant", answer],
    );

    return NextResponse.json({ answer, sources });
  } catch (error) {
    console.error("Chat error:", error);
    return NextResponse.json(
      { error: "Failed to process your question" },
      { status: 500 },
    );
  }
}
