import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { validateRawApiKey } from "@/lib/auth";
import { Connection, Transaction } from "@solana/web3.js";
// import { SOL_DECIMALS } from "@/lib/constants"; // SOL_DECIMALS is not directly used here
import { paymentVerificationQueue } from "@/lib/queue"; // Corrected import path

const PLATFORM_FEE_PERCENT = 0.001; // 0.1%

const connection = new Connection(process.env.SOLANA_RPC_URL!, "confirmed");

export async function POST(req: Request) {
  try {
    const { apiKey, signedTransaction, productId, customerWalletAddress } = await req.json();
    if (!apiKey || !signedTransaction || !productId || !customerWalletAddress) {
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

    // 2. Get Subscription Product details
    const product = await prisma.subscriptionProduct.findUnique({ where: { id: productId } });
    if (!product) {
      return NextResponse.json({ error: "Subscription product not found" }, { status: 404 });
    }

    const expectedAmountSol = product.priceSol;
    const platformFeeSol = expectedAmountSol.mul(PLATFORM_FEE_PERCENT);

    // 3. Submit the signed transaction to Solana
    const transaction = Transaction.from(Buffer.from(signedTransaction, "base64"));
    const txHash = await connection.sendRawTransaction(transaction.serialize());

    // 4. Record payment in DB (initial PENDING status)
    const payment = await prisma.payment.create({
      data: {
        userId: merchant.id,
        apiKeyId: apiKeyRecord.id,
        productId: product.id,
        customer: customerWalletAddress,
        amountSol: expectedAmountSol,
        feeSol: platformFeeSol,
        txHash: txHash,
        status: "PENDING", // Initial status
        currency: "SOL",
      },
    });

    // Enqueue a job for background verification
    await paymentVerificationQueue.add(
      'verifyPayment',
      {
        paymentId: payment.id,
        txHash: txHash,
        customerWalletAddress: customerWalletAddress,
        merchantWalletAddress: merchant.wallet,
        platformWalletAddress: process.env.PLATFORM_WALLET_PUBLIC_KEY!,
        expectedMerchantAmountSol: expectedAmountSol.toNumber(),
        expectedPlatformFeeSol: platformFeeSol.toNumber(),
      },
      { attempts: 5, backoff: { type: 'exponential', delay: 1000 } } // Retry options
    );

    console.log("Payment submitted, verification job enqueued:", payment.id, txHash);

    return NextResponse.json({ success: true, paymentId: payment.id, txHash }, { status: 200 });
  } catch (err: unknown) {
    console.error("Transaction submission error:", err);
    return NextResponse.json({ error: (err instanceof Error ? err.message : "Something went wrong") }, { status: 500 });
  }
}
