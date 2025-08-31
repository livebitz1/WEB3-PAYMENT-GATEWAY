import { prisma } from "@/lib/prisma";
import { Connection, PublicKey, SystemProgram, Transaction } from "@solana/web3.js";

const connection = new Connection("https://api.mainnet-beta.solana.com");

export default async function handler(req: any, res: any) {
  const { apiKey, amount, toWallet } = req.body;

  // 1. Validate API key
  const apiUser = await prisma.apiKey.findUnique({ where: { key: apiKey } });
  if (!apiUser) return res.status(401).json({ error: "Invalid API Key" });

  // 2. Calculate amounts
  const fee = amount * 0.001; // 0.1%
  const merchantAmount = amount - fee;

  // 3. Treasury wallet (your wallet)
  const treasuryWallet = new PublicKey("YOUR_TREASURY_WALLET");

  // 4. Create Solana transaction (pseudo)
  const transaction = new Transaction().add(
    SystemProgram.transfer({
      fromPubkey: new PublicKey("CUSTOMER_PHANTOM_WALLET"), // passed by user via Phantom
      toPubkey: new PublicKey(toWallet),
      lamports: merchantAmount * 1e9,
    }),
    SystemProgram.transfer({
      fromPubkey: new PublicKey("CUSTOMER_PHANTOM_WALLET"),
      toPubkey: treasuryWallet,
      lamports: fee * 1e9,
    })
  );

  // TODO: Send to Phantom wallet for signing

  // 5. Store in DB
  await prisma.transaction.create({
    data: {
      userId: apiUser.userId,
      apiKeyId: apiUser.id,
      amount,
      currency: "SOL",
      txHash: "pending",
      platformFee: fee
    }
  });

  res.status(200).json({ success: true, fee, merchantAmount });
}
