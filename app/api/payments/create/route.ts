import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { validateRawApiKey } from "@/lib/auth";
// import solanaWeb3 from "@solana/web3.js"; // Uncomment and configure for real Solana integration

// Platform fee wallet address (replace with your real wallet)
const PLATFORM_WALLET = "YOUR_PLATFORM_WALLET_ADDRESS";
const PLATFORM_FEE_PERCENT = 0.001; // 0.1%

export async function POST(req: Request) {
  try {
    const { apiKey, amountSol, customerWallet, txHash } = await req.json();
    if (!apiKey || !amountSol || !customerWallet || !txHash) {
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

    // 2. Verify Solana transaction (pseudo-code, replace with real logic)
    // TODO: Use solanaWeb3 to fetch and verify txHash, amount, recipient
    // const tx = await solanaWeb3.getTransaction(txHash);
    // if (!tx || tx.amount !== amountSol || tx.to !== merchant.wallet) {
    //   return NextResponse.json({ error: "Invalid transaction" }, { status: 400 });
    // }

    // 3. Calculate platform fee and merchant amount
    const feeSol = Number(amountSol) * PLATFORM_FEE_PERCENT;
    const merchantAmount = Number(amountSol) - feeSol;

    // 4. Record payment in DB
    const payment = await prisma.payment.create({
      data: {
        userId: merchant.id,
        apiKeyId: apiKeyRecord.id,
        customer: customerWallet,
        amountSol: Number(amountSol),
        feeSol,
        txHash,
        status: "SUCCESS", // Set to PENDING if you want to verify later
      },
    });

    // 5. TODO: Send platform fee to PLATFORM_WALLET (real Solana transfer)
    // TODO: Trigger real-time update via Socket.IO/WebSocket

    return NextResponse.json({ success: true, payment }, { status: 200 });
  } catch (err) {
    console.error("Payment create error:", err);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
