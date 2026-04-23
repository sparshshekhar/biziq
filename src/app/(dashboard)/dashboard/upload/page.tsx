"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function UploadPage() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState("");

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0];
    if (!selected) return;

    const allowed = ["application/pdf", "text/csv"];
    if (!allowed.includes(selected.type)) {
      toast.error("Only PDF and CSV files are supported");
      return;
    }

    if (selected.size > 10 * 1024 * 1024) {
      toast.error("File must be under 10MB");
      return;
    }

    setFile(selected);
  }

  async function handleUpload() {
    if (!file) return;
    setUploading(true);
    setProgress("Uploading file...");

    try {
      const formData = new FormData();
      formData.append("file", file);

      setProgress("Parsing document...");
      const res = await fetch("/api/documents/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error);
        return;
      }

      toast.success(
        `Document processed! ${data.chunksCreated} chunks created.`,
      );
      router.push("/dashboard");
    } catch {
      toast.error("Upload failed. Please try again.");
    } finally {
      setUploading(false);
      setProgress("");
    }
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Upload document</h1>
        <p className="text-gray-500 mt-1">
          Upload a PDF or CSV to start asking questions
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Select file</CardTitle>
          <CardDescription>
            PDF reports, CSV data, financial statements — anything text-based
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div
            className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-gray-400 transition-colors"
            onClick={() => document.getElementById("file-input")?.click()}
          >
            {file ? (
              <div>
                <p className="font-medium text-gray-900">{file.name}</p>
                <p className="text-sm text-gray-500 mt-1">
                  {(file.size / 1024).toFixed(1)} KB ·{" "}
                  {file.type.includes("pdf") ? "PDF" : "CSV"}
                </p>
              </div>
            ) : (
              <div>
                <p className="text-gray-500">Click to select a file</p>
                <p className="text-sm text-gray-400 mt-1">
                  PDF or CSV, max 10MB
                </p>
              </div>
            )}
            <input
              id="file-input"
              type="file"
              accept=".pdf,.csv"
              className="hidden"
              onChange={handleFileChange}
            />
          </div>

          {progress && (
            <p className="text-sm text-blue-600 animate-pulse">{progress}</p>
          )}

          <Button
            onClick={handleUpload}
            disabled={!file || uploading}
            className="w-full"
          >
            {uploading ? progress || "Processing..." : "Upload and process"}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="py-4">
          <p className="text-sm text-gray-600 font-medium mb-2">
            What happens when you upload:
          </p>
          <ol className="text-sm text-gray-500 space-y-1 list-decimal list-inside">
            <li>File is parsed and text is extracted</li>
            <li>Text is split into chunks of ~500 words</li>
            <li>Each chunk is converted to a vector embedding</li>
            <li>Embeddings are stored in PostgreSQL for fast search</li>
            <li>You can then chat with your document using AI</li>
          </ol>
        </CardContent>
      </Card>
    </div>
  );
}
