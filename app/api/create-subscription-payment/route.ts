import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { validateRawApiKey } from "@/lib/auth";
import { Connection, Transaction, SystemProgram, PublicKey, LAMPORTS_PER_SOL } from "@solana/web3.js";
// import { SOL_DECIMALS } from "@/lib/constants";
// import { paymentVerificationQueue } from "@/lib/queue"; // This queue is for submission, not creation

const connection = new Connection(process.env.SOLANA_RPC_URL!, "confirmed");
const PLATFORM_FEE_PERCENT = 0.001; // 0.1%

export async function POST(req: Request) {
  try {
    const { apiKey, productId, customerWalletAddress } = await req.json();

    if (!apiKey || !productId || !customerWalletAddress) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // 1. Validate API key and get merchant
    const apiKeyRecord = await validateRawApiKey(apiKey);
    if (!apiKeyRecord) {
      return NextResponse.json({ error: "Invalid API key" }, { status: 401 });
    }
    const merchant = await prisma.user.findUnique({ where: { id: apiKeyRecord.userId } });
    if (!merchant) {
      return NextResponse.json({ error: "Merchant not found" }, { status: 404 });
    }
    if (!merchant.wallet) {
      return NextResponse.json({ error: "Merchant wallet not configured" }, { status: 400 });
    }

    // 2. Get Subscription Product details
    const product = await prisma.subscriptionProduct.findUnique({ where: { id: productId } });
    if (!product) {
      return NextResponse.json({ error: "Subscription product not found" }, { status: 404 });
    }

    const priceSol = product.priceSol.toNumber(); // Convert Decimal to number for calculations
    const platformFeeSol = priceSol * PLATFORM_FEE_PERCENT;
    const merchantReceiveSol = priceSol - platformFeeSol;

    const customerPublicKey = new PublicKey(customerWalletAddress);
    const merchantPublicKey = new PublicKey(merchant.wallet);
    const platformPublicKey = new PublicKey(process.env.PLATFORM_WALLET_PUBLIC_KEY!);

    // Convert SOL to lamports
    const merchantLamports = merchantReceiveSol * LAMPORTS_PER_SOL;
    const platformLamports = platformFeeSol * LAMPORTS_PER_SOL;

    // For simplicity, we assume the customer has enough for now, and the transaction will fail otherwise.
    if (priceSol <= 0 || merchantReceiveSol <= 0 || platformFeeSol <= 0) {
        return NextResponse.json({ error: "Invalid amounts for transfer" }, { status: 400 });
    }

    // Create a new Transaction object
    const transaction = new Transaction();

    // Add instruction to transfer SOL to merchant
    transaction.add(
      SystemProgram.transfer({
        fromPubkey: customerPublicKey,
        toPubkey: merchantPublicKey,
        lamports: merchantLamports,
      })
    );

    // Add instruction to transfer SOL to platform wallet (fee)
    transaction.add(
      SystemProgram.transfer({
        fromPubkey: customerPublicKey,
        toPubkey: platformPublicKey,
        lamports: platformLamports,
      })
    );

    // Set the fee payer and recent blockhash
    // The fee payer will be the customer, this will be signed by their wallet
    transaction.feePayer = customerPublicKey;
    transaction.recentBlockhash = (await connection.getLatestBlockhash()).blockhash;

    // Serialize the transaction (without customer signature) and return it
    const serializedTransaction = transaction.serialize({ requireAllSignatures: false, verifySignatures: false });

    return NextResponse.json({ success: true, transaction: serializedTransaction.toString("base64") }, { status: 200 });
  } catch (err: unknown) {
    console.error("Error creating subscription payment transaction:", err);
    return NextResponse.json({ error: (err instanceof Error ? err.message : "Something went wrong") }, { status: 500 });
  }
}
