import { NextApiRequest, NextApiResponse } from "next";
import pool from "@/lib/db";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") return res.status(405).end();

  const { userId, amount, chain } = req.body;

  // Create a new pending payment record
  const result = await pool.query(
    "INSERT INTO payments (user_id, amount, chain, tx_hash) VALUES ($1, $2, $3, $4) RETURNING id",
    [userId, amount, chain, "pending"]
  );

  res.json({
    paymentId: result.rows[0].id,
    amount,
    chain,
    message: "Payment intent created. Send crypto to our gateway address."
  });
}
