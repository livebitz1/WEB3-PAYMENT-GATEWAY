import { prisma } from "@/lib/prisma";
import { Connection, PublicKey, Transaction, SystemProgram } from "@solana/web3.js";

const connection = new Connection("https://api.mainnet-beta.solana.com");

export async function POST(req: Request) {
  const { apiKey, amount, customerWallet } = await req.json();

  // Validate API key
  const user = await prisma.user.findUnique({ where: { apiKey } });
  if (!user) return new Response("Invalid API Key", { status: 401 });

  const userWallet = new PublicKey(user.wallet);
  const customer = new PublicKey(customerWallet);

  // Amount in lamports (1 SOL = 1e9 lamports)
  const lamports = amount * 1e9;

  // Fee = 0.1%
  const fee = lamports * 0.001;
  const merchantAmount = lamports - fee;

  // Build transactions
  const transaction = new Transaction().add(
    SystemProgram.transfer({
      fromPubkey: customer,
      toPubkey: userWallet,
      lamports: merchantAmount,
    }),
    SystemProgram.transfer({
      fromPubkey: customer,
      toPubkey: new PublicKey("YOUR_WALLET_HERE"), // your wallet
      lamports: fee,
    })
  );

  // Return unsigned transaction to frontend (customer signs in Phantom)
  const serialized = transaction.serialize({ requireAllSignatures: false });
  
  // Save transaction log
  await prisma.transaction.create({
    data: {
      userId: user.id,
      amount,
      fee: fee / 1e9,
      customerWallet,
      txHash: "pending"
    }
  });

  return new Response(JSON.stringify({ transaction: serialized.toString("base64") }));
}
