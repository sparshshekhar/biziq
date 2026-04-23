import { query } from "@/lib/db";
import { generateEmbedding } from "@/lib/embeddings";

export async function semanticSearch(
  userQuery: string,
  userId: string,
  limit = 5,
): Promise<{ content: string; similarity: number; documentName: string }[]> {
  const queryEmbedding = await generateEmbedding(userQuery);

  const result = await query(
    `SELECT
       dc.content,
       d.name as document_name,
       1 - (dc.embedding <=> $1::vector) as similarity
     FROM document_chunks dc
     JOIN documents d ON dc.document_id = d.id
     WHERE dc.user_id = $2
     ORDER BY dc.embedding <=> $1::vector
     LIMIT $3`,
    [JSON.stringify(queryEmbedding), userId, limit],
  );

  return result.rows.map((row) => ({
    content: row.content,
    similarity: parseFloat(row.similarity),
    documentName: row.document_name,
  }));
}
