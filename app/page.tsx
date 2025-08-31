"use client";

import { useRouter } from "next/navigation";

export default function HomePage() {
  const router = useRouter();

  return (
    <main className="flex flex-col items-center justify-center min-h-screen bg-gray-950 text-white p-6">
      <h1 className="text-3xl font-bold mb-6">Welcome to Web3 Payments</h1>

      <button
        onClick={() => router.push("/login")}
        className="px-4 py-2 bg-blue-700 hover:bg-blue-800 rounded-lg text-white font-semibold shadow transition"
      >
        Go to Login Page
      </button>
    </main>
  );
}
