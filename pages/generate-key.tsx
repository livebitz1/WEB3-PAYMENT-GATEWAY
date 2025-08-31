import { useState } from "react";

export default function GenerateKeyPage() {
  const [email, setEmail] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleGenerate() {
    setLoading(true);
    setError("");
    setApiKey("");

    try {
      const res = await fetch("/api/api-keys/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to generate key");

      setApiKey(data.apiKey);
    } catch (err: unknown) {
      setError((err instanceof Error ? err.message : "An unknown error occurred"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-black text-white">
      <div className="bg-gray-900 p-6 rounded-xl shadow-lg w-96">
        <h1 className="text-xl font-bold mb-4">Generate API Key</h1>

        <input
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full p-2 mb-4 rounded bg-gray-800 border border-gray-700 text-white"
        />

        <button
          onClick={handleGenerate}
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 transition p-2 rounded font-semibold"
        >
          {loading ? "Generating..." : "Generate Key"}
        </button>

        {error && <p className="mt-4 text-red-400">{error}</p>}

        {apiKey && (
          <div className="mt-4 p-3 bg-gray-800 rounded">
            <p className="text-sm">Your API Key:</p>
            <p className="font-mono break-all text-green-400">{apiKey}</p>
            <button
              onClick={() => navigator.clipboard.writeText(apiKey)}
              className="mt-2 text-xs underline text-blue-400"
            >
              Copy to clipboard
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
