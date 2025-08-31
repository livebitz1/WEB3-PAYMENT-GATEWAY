"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const router = useRouter();

  async function handleLogin() {
    setMessage("Logging in...");
    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (res.ok) {
        setMessage("✅ Login successful!");
        if (typeof window !== "undefined") {
          localStorage.setItem("user_email", email);
        }
        setTimeout(() => router.push("/dashboard"), 700);
      } else {
        setMessage("❌ " + data.error);
      }
    } catch (err: unknown) {
      setMessage("❌ " + (err instanceof Error ? err.message : "An unknown error occurred"));
    }
  }

  return (
    <main className="flex flex-col items-center justify-center min-h-screen bg-gray-950 text-white p-6">
      <h1 className="text-3xl font-bold mb-6">🔑 Login</h1>

      <div className="w-full max-w-md bg-gray-900 p-6 rounded-xl shadow-lg space-y-4">
        <input
          type="email"
          placeholder="Enter email"
          className="w-full p-3 rounded-lg bg-gray-800 border border-gray-700 focus:outline-none"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="password"
          placeholder="Enter password"
          className="w-full p-3 rounded-lg bg-gray-800 border border-gray-700 focus:outline-none"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button
          onClick={handleLogin}
          className="w-full bg-green-600 hover:bg-green-700 text-white p-3 rounded-lg"
        >
          Login
        </button>

        {message && (
          <p className="mt-4 text-center text-sm text-gray-300">{message}</p>
        )}
      </div>
    </main>
  );
}
