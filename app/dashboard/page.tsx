"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface ApiKey {
  id: string;
  key: string;
}

interface User {
  id: string;
  email: string;
  wallet: string;
}

// API Key Manager Component
function ApiKeyManager({ email }: { email: string }) {
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  // Fetch API keys
  useEffect(() => {
    async function fetchKeys() {
      setLoading(true);
      const res = await fetch(`/api/api-keys/list?email=${encodeURIComponent(email)}`);
      const data = await res.json();
      if (res.ok) setApiKeys(data.apiKeys);
      setLoading(false);
    }
    if (email) fetchKeys();
  }, [email]);

  // Create API key
  async function handleCreate() {
    setMessage("");
    setLoading(true);
    const res = await fetch("/api/api-keys/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = await res.json();
    if (res.ok) {
      setMessage("API key created!");
      setApiKeys((prev) => [...prev, { id: data.id, key: data.apiKey }]);
    } else {
      setMessage(data.error || "Failed to create API key");
    }
    setLoading(false);
  }

  // Revoke API key
  async function handleRevoke(id: string) {
    setMessage("");
    setLoading(true);
    const res = await fetch("/api/api-keys/revoke", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ apiKeyId: id, email }),
    });
    const data = await res.json();
    if (res.ok) {
      setMessage("API key revoked!");
      setApiKeys((prev) => prev.filter((k) => k.id !== id));
    } else {
      setMessage(data.error || "Failed to revoke API key");
    }
    setLoading(false);
  }

  // Copy API key
  function handleCopy(key: string) {
    navigator.clipboard.writeText(key);
    setMessage("Copied to clipboard!");
  }

  return (
    <div className="w-full">
      <div className="flex flex-col gap-4">
        {loading && <div className="text-gray-400">Loading...</div>}
        {apiKeys.length === 0 && !loading && <div className="text-gray-400">No API keys found.</div>}
        {apiKeys.map((k, i) => (
          <div key={k.id || k.key || i} className="flex items-center gap-2 bg-gray-800 px-4 py-2 rounded-lg font-mono text-purple-400">
            <span className="flex-1 break-all">{k.key || "sk_..."}</span>
            <button className="bg-blue-700 hover:bg-blue-800 px-3 py-1 rounded text-xs font-semibold" onClick={() => handleCopy(k.key)}>Copy</button>
            <button className="bg-red-700 hover:bg-red-800 px-3 py-1 rounded text-xs font-semibold" onClick={() => handleRevoke(k.id)}>Revoke</button>
          </div>
        ))}
      </div>
      <button className="mt-4 bg-green-600 hover:bg-green-700 px-4 py-2 rounded-lg font-semibold shadow transition flex items-center gap-2" onClick={handleCreate} disabled={loading}>
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>
        Create API Key
      </button>
      {message && <div className="mt-2 text-sm text-gray-300">{message}</div>}
    </div>
  );
}

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get email from localStorage (set after login)
    const email = typeof window !== "undefined" ? localStorage.getItem("user_email") : null;
    async function checkAuth() {
      if (!email) {
        router.push("/signup");
        setLoading(false);
        return;
      }
      const res = await fetch(`/api/me?email=${encodeURIComponent(email)}`);
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
      } else {
        router.push("/signup");
      }
      setLoading(false);
    }
    checkAuth();
  }, [router]);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-white">Loading...</div>;
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-800 text-white flex flex-col items-center p-6">
      <div className="w-full max-w-2xl">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-extrabold tracking-tight">Merchant Dashboard</h1>
          <button className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg font-semibold shadow transition" onClick={() => { localStorage.removeItem('user_email'); router.push('/'); }}>Logout</button>
        </div>
        {user && (
          <div className="bg-gray-900/80 backdrop-blur-lg p-6 rounded-2xl shadow-xl mb-8 flex flex-col md:flex-row items-center gap-6">
            <div className="flex-1">
              <h2 className="text-2xl font-bold mb-2 flex items-center gap-2">
                <span className="inline-block w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                Welcome, {user.email}
              </h2>
              <p className="mb-2 text-gray-300">Wallet: <span className="font-mono text-purple-400">{user.wallet}</span></p>
              <div className="flex gap-4 mt-4">
                <button className="bg-blue-700 hover:bg-blue-800 px-4 py-2 rounded-lg font-semibold shadow transition">View Profile</button>
                <button className="bg-purple-700 hover:bg-purple-800 px-4 py-2 rounded-lg font-semibold shadow transition">API Keys</button>
              </div>
            </div>
            <div className="flex flex-col items-center justify-center">
              <div className="bg-gray-800 p-4 rounded-xl shadow-lg text-center">
                <div className="text-3xl font-bold text-green-400">$<span id="total-payments">0</span></div>
                <div className="text-sm text-gray-400">Total Payments</div>
              </div>
            </div>
          </div>
        )}
        <div className="bg-gray-900/80 backdrop-blur-lg p-6 rounded-2xl shadow-xl mb-8">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <svg className="w-5 h-5 text-purple-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M17 9V7a5 5 0 00-10 0v2M5 9h14v10a2 2 0 01-2 2H7a2 2 0 01-2-2V9z" /></svg>
            Payment History
          </h2>
          <table className="w-full text-left border-separate border-spacing-y-2">
            <thead>
              <tr className="text-gray-400 text-sm">
                <th>Date</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Tx Hash</th>
              </tr>
            </thead>
            <tbody>
              {/* Real payment data rows should be rendered here */}
            </tbody>
          </table>
        </div>
        <div className="bg-gray-900/80 backdrop-blur-lg p-6 rounded-2xl shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <svg className="w-5 h-5 text-blue-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 11c0-1.104.896-2 2-2s2 .896 2 2-.896 2-2 2-2-.896-2-2zm0 0V7m0 4v4m0-4H8m4 0h4" /></svg>
              API Key Management
            </h2>
            <button className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded-lg font-semibold shadow transition flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>
              Create API Key
            </button>
          </div>
          {user?.email && <ApiKeyManager email={user.email} />}
        </div>
      </div>
    </main>
  );
}
