import { NextApiRequest, NextApiResponse } from "next";
import pool from "@/lib/db";
import { checkEthPayment } from "@/lib/eth";
import { checkSolanaPayment } from "@/lib/solana";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { paymentId, txHash } = req.body;

  const payment = await pool.query("SELECT * FROM payments WHERE id=$1", [paymentId]);
  if (!payment.rows.length) return res.status(404).json({ error: "Not found" });

  const { amount, chain } = payment.rows[0];
  let isValid = false;

  if (chain === "ETH") {
    isValid = await checkEthPayment(txHash, amount);
  } else if (chain === "SOL") {
    isValid = !!(await checkSolanaPayment(txHash, process.env.SOLANA_GATEWAY_PUBLIC_KEY!, amount));
  }

  if (!isValid) return res.status(400).json({ status: "failed" });

  // Update DB with transaction
  await pool.query("UPDATE payments SET tx_hash=$1 WHERE id=$2", [txHash, paymentId]);

  // Take your 0.1% commission logic here

  res.json({ status: "success", txHash });
}
