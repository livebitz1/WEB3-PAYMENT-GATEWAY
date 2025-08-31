import { Connection, LAMPORTS_PER_SOL, PublicKey, SystemProgram } from "@solana/web3.js";

export const connection = new Connection(process.env.SOLANA_RPC_URL!, "confirmed");

// New comprehensive verification function
export async function verifySolanaPayment(
  txHash: string,
  expectedCustomer: PublicKey,
  expectedMerchant: PublicKey,
  expectedPlatform: PublicKey,
  expectedMerchantAmountSol: number,
  expectedPlatformFeeSol: number
) {
  const tx = await connection.getTransaction(txHash, { commitment: "confirmed" });
  if (!tx) {
    console.log(`Transaction ${txHash} not found.`);
    return { isValid: false, reason: "Transaction not found" };
  }

  // Check for successful transaction status (if meta exists and no error)
  if (tx.meta?.err) {
    console.log(`Transaction ${txHash} failed on chain:`, tx.meta.err);
    return { isValid: false, reason: `Transaction failed on chain: ${JSON.stringify(tx.meta.err)}` };
  }

  const preBalances = tx.meta?.preBalances || [];
  const postBalances = tx.meta?.postBalances || [];
  const accountKeys = tx.transaction.message.accountKeys.map(key => key.toBase58());

  const customerIndex = accountKeys.findIndex(key => new PublicKey(key).equals(expectedCustomer));
  const merchantIndex = accountKeys.findIndex(key => new PublicKey(key).equals(expectedMerchant));
  const platformIndex = accountKeys.findIndex(key => new PublicKey(key).equals(expectedPlatform));

  if (customerIndex === -1) return { isValid: false, reason: "Customer account not found in transaction" };
  if (merchantIndex === -1) return { isValid: false, reason: "Merchant account not found in transaction" };
  if (platformIndex === -1) return { isValid: false, reason: "Platform account not found in transaction" };

  const expectedMerchantLamports = Math.round(expectedMerchantAmountSol * LAMPORTS_PER_SOL);
  const expectedPlatformLamports = Math.round(expectedPlatformFeeSol * LAMPORTS_PER_SOL);

  // Verify transfers by checking balance changes
  const customerBalanceChange = preBalances[customerIndex] - postBalances[customerIndex];
  const merchantBalanceChange = postBalances[merchantIndex] - preBalances[merchantIndex];
  const platformBalanceChange = postBalances[platformIndex] - preBalances[platformIndex];

  // Check if the total amount was deducted from the customer
  if (customerBalanceChange < (expectedMerchantLamports + expectedPlatformLamports)) {
    return { isValid: false, reason: "Customer balance deduction insufficient" };
  }
  
  // Check if the merchant received the correct amount
  if (merchantBalanceChange !== expectedMerchantLamports) {
    return { isValid: false, reason: `Merchant received incorrect amount. Expected: ${expectedMerchantLamports}, Got: ${merchantBalanceChange}` };
  }

  // Check if the platform received the correct fee
  if (platformBalanceChange !== expectedPlatformLamports) {
    return { isValid: false, reason: `Platform received incorrect fee. Expected: ${expectedPlatformLamports}, Got: ${platformBalanceChange}` };
  }

  // Additionally, verify the instructions to ensure they are SystemProgram transfers
  const systemProgramId = SystemProgram.programId.toBase58();
  const transferInstructions = tx.transaction.message.instructions.filter(
    inst => new PublicKey(tx.transaction.message.accountKeys[inst.programIdIndex]).toBase58() === systemProgramId
  );

  // A simple transfer should ideally have two transfers: customer -> merchant, customer -> platform
  // We are looking for at least two SystemProgram transfer instructions from the customer
  let foundMerchantTransfer = false;
  let foundPlatformTransfer = false;

  for (const instruction of transferInstructions) {
    // This is a simplified check. A more robust check would decode instruction data.
    // For SystemProgram.transfer, we expect the 'from' account to be the customer
    // and the 'to' account to be either merchant or platform.
    const fromAccount = tx.transaction.message.accountKeys[instruction.accounts[0]].toBase58();
    const toAccount = tx.transaction.message.accountKeys[instruction.accounts[1]].toBase58();

    if (fromAccount === expectedCustomer.toBase58()) {
      if (toAccount === expectedMerchant.toBase58() && merchantBalanceChange > 0) {
        foundMerchantTransfer = true;
      } else if (toAccount === expectedPlatform.toBase58() && platformBalanceChange > 0) {
        foundPlatformTransfer = true;
      }
    }
  }

  if (foundMerchantTransfer && foundPlatformTransfer) {
    return { isValid: true, reason: "Payment successfully verified" };
  } else {
    return { isValid: false, reason: "Missing expected transfer instructions" };
  }
}
