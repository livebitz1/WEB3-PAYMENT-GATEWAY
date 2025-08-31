"use client"

// - Replaced custom inputs/buttons with shadcn Input, Label, Button
// - Replaced third-party syntax highlighter with a simple pre/code block in a ScrollArea
// - Added a live preview card using shadcn Card
// - Kept functionality (generate/reset/copy) and improved code injection safety for strings

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"

export default function SubscriptionCardGenerator() {
  const [priceSol, setPriceSol] = useState<number>(0.01) // Default SOL price
  const [productId, setProductId] = useState<string>("pro-plan-monthly") // Example product ID
  const [apiKey, setApiKey] = useState<string>("")
  const [code, setCode] = useState<string>("")
  const [copied, setCopied] = useState<boolean>(false)

  function handleGenerate() {
    // Safer string embedding to avoid breaking quotes in the snippet
    const safeProductId = JSON.stringify(productId)
    const safeApiKey = JSON.stringify(apiKey)

    const snippet = `import React from 'react';
import { WalletAdapterNetwork } from '@solana/wallet-adapter-base';
import {
  ConnectionProvider,
  WalletProvider,
  useWallet
} from '@solana/wallet-adapter-react';
import {
  WalletModalProvider,
  WalletMultiButton
} from '@solana/wallet-adapter-react-ui';
import { PhantomWalletAdapter } from '@solana/wallet-adapter-phantom';
import { clusterApiUrl } from '@solana/web3.js';
import { useMemo } from 'react';
import SubscriptionPayButton from './SubscriptionPayButton'; // Adjust path as needed

require('@solana/wallet-adapter-react-ui/styles.css');

const network = WalletAdapterNetwork.Devnet; // Or Mainnet-beta
const endpoint = process.env.NEXT_PUBLIC_SOLANA_RPC_URL || clusterApiUrl(network);

export default function EmbeddedSubscriptionCard() {
  const wallets = useMemo(() => [new PhantomWalletAdapter()], [network]);

  return (
    <ConnectionProvider endpoint={endpoint}>
      <WalletProvider wallets={wallets} autoConnect>
        <WalletModalProvider>
          <div className="rounded-xl border bg-card text-card-foreground p-6 shadow-sm max-w-sm">
            <h2 className="text-xl font-semibold mb-1">Subscription for product: {"${productId}"}</h2>
            <div className="text-3xl font-bold text-primary">Price will be fetched from backend</div>
            <WalletMultiButton />
            <SubscriptionPayButton apiKey={${safeApiKey}} productId={${safeProductId}} />
            <div className="mt-3 text-sm text-muted-foreground">Status will appear here.</div>
          </div>
        </WalletModalProvider>
      </WalletProvider>
    </ConnectionProvider>
  );
}`
    setCode(snippet)
    setCopied(false)
  }

  function handleReset() {
    setProductId("pro-plan-monthly")
    setPriceSol(0.01)
    setApiKey("")
    setCode("")
    setCopied(false)
  }

  async function handleCopy() {
    if (!code) return
    await navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div className="dark">
      <main className="min-h-dvh bg-background text-foreground">
        <section className="container mx-auto px-4 py-10">
          <div className="mb-8">
            <h1 className="text-balance text-2xl font-semibold">Subscription Card Generator</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Configure your plan and generate a copy-paste component. Minimal, responsive, and built with shadcn/ui.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {/* Left: Form */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Configuration</CardTitle>
                <CardDescription>Set your plan details and generate the component code.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="product-id">Product ID</Label>
                  <Input
                    id="product-id"
                    placeholder="e.g. pro-plan-monthly"
                    aria-label="Product ID"
                    value={productId}
                    onChange={(e) => setProductId(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="price-sol">Price (SOL)</Label>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">◎</span>
                    <Input
                      id="price-sol"
                      type="number"
                      inputMode="decimal"
                      min={0}
                      step="0.000000001" // For SOL decimals
                      placeholder="e.g. 0.01"
                      aria-label="Price in SOL"
                      value={priceSol}
                      onChange={(e) => setPriceSol(Number(e.target.value))}
                      className="[-moz-appearance:textfield] [appearance:textfield]"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="api-key">API key</Label>
                  <Input
                    id="api-key"
                    placeholder="Your API key"
                    aria-label="API key"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">This will be embedded into the generated snippet.</p>
                </div>

                <div className="flex gap-3">
                  <Button className="flex-1" onClick={handleGenerate}>
                    Generate code
                  </Button>
                  <Button variant="outline" className="flex-1 bg-transparent" onClick={handleReset}>
                    Reset
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Right: Preview */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Preview</CardTitle>
                <CardDescription>See how your subscription card might look.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className={cn("rounded-xl border bg-card text-card-foreground p-6 shadow-sm max-w-sm")}>
                  <h2 className="text-xl font-semibold mb-1">{productId || "Your Product"}</h2>
                  <div className="text-3xl font-bold text-foreground">◎{priceSol || 0} SOL</div>
                  <Button className="mt-4">Subscribe with Phantom</Button>
                  <p className="mt-3 text-sm text-muted-foreground">Status will appear here.</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Code output */}
          <div className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Generated Component</CardTitle>
                <CardDescription>Copy and paste into your project.</CardDescription>
              </CardHeader>
              <CardContent>
                {code ? (
                  <div className="space-y-3">
                    <ScrollArea className="h-[420px] rounded-md border bg-background">
                      <pre className="m-0 p-4 text-xs leading-relaxed font-mono text-foreground">
                        <code>{code}</code>
                      </pre>
                    </ScrollArea>
                    <div className="flex items-center gap-3">
                      <Button onClick={handleCopy}>{copied ? "Copied!" : "Copy code"}</Button>
                      <p className="text-xs text-muted-foreground">
                        Simple, readable code block without heavy styling.
                      </p>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    Fill out the form and click “Generate code” to view your component.
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </section>
      </main>
    </div>
  )
}
