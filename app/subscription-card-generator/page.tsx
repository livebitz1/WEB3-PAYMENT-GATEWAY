"use client";
import { useState } from "react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";

export default function SubscriptionCardGenerator() {
  const [price, setPrice] = useState(10);
  const [planName, setPlanName] = useState("Pro Plan");
  const [apiKey, setApiKey] = useState("");
  const [code, setCode] = useState("");

  function handleGenerate() {
    const snippet = `import { useState } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';

export function Web3SubscriptionCard({ price = ${price}, apiKey = '${apiKey}', planName = '${planName}' }) {
  const { publicKey, connect, connected } = useWallet();
  const [status, setStatus] = useState('');

  async function handlePay() {
    setStatus('Processing...');
    if (!connected) await connect();
    const res = await fetch('/api/payments/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        apiKey,
        amountSol: price,
        customerWallet: publicKey?.toString(),
      }),
    });
    const data = await res.json();
    if (res.ok) setStatus('Payment successful!');
    else setStatus(data.error || 'Payment failed');
  }

  return (
    <div style={{background:'#18181b',color:'#fff',borderRadius:12,padding:24,maxWidth:340,boxShadow:'0 2px 16px #0002'}}>
      <h2 style={{fontWeight:'bold',fontSize:22,marginBottom:8}}>{planName}</h2>
      <div style={{fontSize:32,fontWeight:'bold',color:'#22c55e'}}>${price} SOL</div>
      <button onClick={handlePay} style={{marginTop:16,padding:'10px 24px',background:'#6366f1',color:'#fff',border:'none',borderRadius:8,fontWeight:'bold',fontSize:16}}>Pay with Phantom</button>
      {status && <div style={{marginTop:12,fontSize:14}}>{status}</div>}
    </div>
  );
}`;
    setCode(snippet);
  }

  function handleReset() {
    setPlanName("Pro Plan");
    setPrice(10);
    setApiKey("");
    setCode("");
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col items-center p-8">
      <h1 className="text-3xl font-bold mb-6">Subscription Card Generator</h1>
      <div className="bg-gray-900 p-6 rounded-xl shadow-lg w-full max-w-md mb-8 flex flex-col gap-4">
        <input
          type="text"
          placeholder="Plan Name"
          className="p-3 rounded-lg bg-gray-800 border border-gray-700"
          value={planName}
          onChange={(e) => setPlanName(e.target.value)}
        />
        <input
          type="number"
          placeholder="Price (SOL)"
          className="p-3 rounded-lg bg-gray-800 border border-gray-700"
          value={price}
          onChange={(e) => setPrice(Number(e.target.value))}
        />
        <input
          type="text"
          placeholder="API Key"
          className="p-3 rounded-lg bg-gray-800 border border-gray-700"
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
        />
        <div className="flex gap-4">
          <button
            className="bg-green-600 hover:bg-green-700 text-white p-3 rounded-lg font-semibold flex-1"
            onClick={handleGenerate}
          >
            Generate Card Code
          </button>
          <button
            className="bg-red-600 hover:bg-red-700 text-white p-3 rounded-lg font-semibold flex-1"
            onClick={handleReset}
          >
            Reset
          </button>
        </div>
      </div>
      {code && (
        <div className="w-full max-w-2xl bg-gray-900 p-6 rounded-xl shadow-lg">
          <h2 className="text-lg font-bold mb-4">Your Subscription Card Component</h2>
          <SyntaxHighlighter language="javascript" style={vscDarkPlus} className="rounded-lg">
            {code}
          </SyntaxHighlighter>
          <button
            className="mt-4 bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-lg font-semibold"
            onClick={() => navigator.clipboard.writeText(code)}
          >
            Copy Code
          </button>
        </div>
      )}
    </div>
  );
}
