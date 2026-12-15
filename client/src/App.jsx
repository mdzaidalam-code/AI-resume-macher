import { useState } from "react";

const AI_URL = "http://localhost:8000";
const MAX_MB = 5;

export default function App() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  function handleFileChange(e) {
    const picked = e.target.files[0];
    setResult(null);
    setError("");
    setFile(null);

    if (!picked) return;

    if (picked.type !== "application/pdf") {
      setError("Please choose a PDF file.");
      return;
    }
    if (picked.size > MAX_MB * 1024 * 1024) {
      setError(`File must be under ${MAX_MB} MB.`);
      return;
    }
    setFile(picked);
  }

  async function handleUpload() {
    setLoading(true);
    setError("");
    setResult(null);

    try {
      // FormData sends the file as multipart/form-data, the format browsers use for file uploads
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch(`${AI_URL}/extract`, {
        method: "POST",
        body: formData, // don't set Content-Type yourself; the browser adds the boundary
      });
      const data = await res.json();

      // FastAPI puts error messages in the "detail" field
      if (!res.ok) throw new Error(data.detail || "Upload failed");

      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-100 py-10 px-4">
      <div className="mx-auto max-w-3xl space-y-6">
        <h1 className="text-3xl font-bold text-slate-800">Resume Upload</h1>

        <div className="rounded-xl bg-white p-6 shadow space-y-4">
          <input
            type="file"
            accept="application/pdf"
            onChange={handleFileChange}
            className="block w-full text-sm text-slate-600 file:mr-4 file:rounded-md file:border-0 file:bg-indigo-600 file:px-4 file:py-2 file:text-white hover:file:bg-indigo-700"
          />

          {file && (
            <p className="text-sm text-slate-500">
              Selected: {file.name} ({(file.size / 1024).toFixed(0)} KB)
            </p>
          )}

          <button
            onClick={handleUpload}
            disabled={!file || loading}
            className="rounded-md bg-indigo-600 px-5 py-2 text-white font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Extracting..." : "Extract text"}
          </button>

          {error && (
            <div className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</div>
          )}
        </div>

        {result && (
          <div className="rounded-xl bg-white p-6 shadow space-y-3">
            <div className="flex gap-6 text-sm text-slate-600">
              <span>Pages: <strong>{result.pages}</strong></span>
              <span>Characters: <strong>{result.characters}</strong></span>
            </div>
            <pre className="max-h-96 overflow-auto whitespace-pre-wrap rounded-md bg-slate-50 p-4 text-sm text-slate-800">
              {result.text}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}