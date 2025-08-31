import { Connection, PublicKey } from "@solana/web3.js";

const connection = new Connection(process.env.SOLANA_RPC_URL!);

export async function checkSolanaPayment(txHash: string, gatewayAddress: string, expectedAmount: number) {
  const tx = await connection.getTransaction(txHash, { commitment: "finalized" });
  if (!tx) return false;

  const instructions = tx.transaction.message.instructions;

  // You’d parse SOL transfer amount + recipient here
  // (simplified check)
  return tx.meta?.postBalances?.some(balance => balance >= expectedAmount);
}
