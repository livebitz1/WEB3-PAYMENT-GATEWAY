import React from 'react';
import { Transaction } from '@solana/web3.js';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';

// If you use wallet-adapter UI, import styles in _app.tsx
// import '@solana/wallet-adapter-react-ui/styles.css';

type Props = {
  apiKey: string;
  productId: string;
};

export default function SubscriptionPayButton({ apiKey, productId }: Props) {
  const { publicKey, signTransaction } = useWallet();

  async function handlePay() {
    if (!publicKey) {
      alert('Connect Phantom wallet first');
      return;
    }

    // 1) Request unsigned transaction from your backend
    const res = await fetch('/api/create-subscription-payment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        apiKey,
        productId,
        customerWalletAddress: publicKey.toString(),
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      alert('Error creating payment: ' + JSON.stringify(data));
      return;
    }

    const serialized = data.transaction;
    const tx = Transaction.from(Buffer.from(serialized, 'base64'));

    // 2) Sign transaction with Phantom
    const signed = await signTransaction!(tx);

    // 3) Submit the signed transaction to your backend for broadcasting
    const submitRes = await fetch('/api/payments/submit-signed-transaction', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        apiKey,
        signedTransaction: signed.serialize().toString('base64'),
        productId,
        customerWalletAddress: publicKey.toString(),
      }),
    });

    const submitData = await submitRes.json();
    if (!submitRes.ok) {
      alert('Error submitting signed transaction: ' + JSON.stringify(submitData));
      return;
    }

    alert('Payment submitted for verification: ' + submitData.txHash);
    // No longer verifying here, backend handles deep verification
  }

  return <button onClick={handlePay}>Subscribe with Phantom</button>;
}
