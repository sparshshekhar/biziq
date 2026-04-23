export async function parsePDF(buffer: Buffer): Promise<string> {
  const pdfjsLib = await import("pdfjs-dist/legacy/build/pdf.mjs");
  pdfjsLib.GlobalWorkerOptions.workerSrc = "";

  const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(buffer) });
  const pdf = await loadingTask.promise;

  let fullText = "";

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const textContent = await page.getTextContent();
    const pageText = textContent.items
      .map((item: any) => ("str" in item ? item.str : ""))
      .join(" ");
    fullText += pageText + "\n";
  }

  return fullText;
}

export async function parseCSV(buffer: Buffer): Promise<string> {
  const content = buffer.toString("utf-8");
  const lines = content.split("\n").filter((line) => line.trim());

  if (lines.length === 0) return "";

  const headers = lines[0].split(",").map((h) => h.trim());
  const rows = lines.slice(1);

  let text = `This document contains ${rows.length} records with fields: ${headers.join(", ")}.\n\n`;

  rows.slice(0, 100).forEach((row, i) => {
    const values = row.split(",").map((v) => v.trim());
    const record = headers
      .map((h, j) => `${h}: ${values[j] ?? "N/A"}`)
      .join(", ");
    text += `Record ${i + 1}: ${record}\n`;
  });

  return text;
}

export async function parseFile(
  buffer: Buffer,
  fileType: string,
): Promise<string> {
  if (fileType === "application/pdf" || fileType.includes("pdf")) {
    return parsePDF(buffer);
  }
  if (fileType === "text/csv" || fileType.includes("csv")) {
    return parseCSV(buffer);
  }
  throw new Error(`Unsupported file type: ${fileType}`);
}
