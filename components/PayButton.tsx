import React from 'react';
import { Transaction } from '@solana/web3.js';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';

// If you use wallet-adapter UI, import styles in _app.tsx
// import '@solana/wallet-adapter-react-ui/styles.css';

type Props = {
  apiKey: string;
  amountSol: number;
  merchantPubkey: string;
};

export default function PayButton({ apiKey, amountSol, merchantPubkey }: Props) {
  const { connection } = useConnection();
  const { publicKey, signTransaction, sendTransaction } = useWallet();

  async function handlePay() {
    if (!publicKey) {
      alert('Connect Phantom wallet first');
      return;
    }

    // 1) Request unsigned transaction from your backend
    const res = await fetch('/api/payments/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        apiKey,
        amountSol,
        customerPubkey: publicKey.toString(),
        merchantPubkey
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      alert('error creating payment: ' + JSON.stringify(data));
      return;
    }

    const serialized = data.transaction;
    const tx = Transaction.from(Buffer.from(serialized, 'base64'));

    // 2) Sign transaction with Phantom
    const signed = await signTransaction!(tx);

    // 3) Send transaction
    const raw = signed.serialize();
    const txid = await connection.sendRawTransaction(raw);

    // Optional: wait confirmation
    await connection.confirmTransaction(txid, 'confirmed');

    // 4) Notify your backend to verify + update DB
    await fetch('/api/payments/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ paymentId: data.paymentId, txHash: txid }),
    });

    alert('Payment sent: ' + txid);
  }

  return <button onClick={handlePay}>Pay {amountSol} SOL with Phantom</button>;
}
