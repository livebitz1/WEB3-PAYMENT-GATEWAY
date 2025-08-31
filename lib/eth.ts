import { ethers } from "ethers";

const provider = new ethers.JsonRpcProvider(process.env.ETH_RPC_URL);
const wallet = new ethers.Wallet(process.env.ETH_GATEWAY_PRIVATE_KEY!, provider);

export async function checkEthPayment(txHash: string, expectedAmount: string) {
  const tx = await provider.getTransaction(txHash);
  if (!tx) return false;

  // Check if sent to gateway wallet and amount matches
  const toGateway = tx.to?.toLowerCase() === wallet.address.toLowerCase();
  const correctAmount = ethers.formatEther(tx.value) === expectedAmount;

  return toGateway && correctAmount;
}
