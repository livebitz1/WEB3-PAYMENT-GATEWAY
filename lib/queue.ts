import { Queue, Worker, Job } from 'bullmq';
import Redis from 'ioredis';
import { prisma } from "@/lib/prisma";
import { verifySolanaPayment } from "./solana";
import { PublicKey } from "@solana/web3.js";

// Redis connection for BullMQ
const redisConnection = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
});

export const paymentVerificationQueue = new Queue('paymentVerification', {
  connection: redisConnection,
});

// Define the worker to process jobs from the queue
export const paymentVerificationWorker = new Worker('paymentVerification', async (job: Job) => {
  const { paymentId, txHash, customerWalletAddress, merchantWalletAddress, platformWalletAddress, expectedMerchantAmountSol, expectedPlatformFeeSol } = job.data;

  console.log(`Processing payment verification job for paymentId: ${paymentId}, txHash: ${txHash}`);

  try {
    // Retrieve payment details from DB to ensure consistency
    const payment = await prisma.payment.findUnique({ where: { id: paymentId } });
    if (!payment) {
      console.error(`Payment ${paymentId} not found for verification.`);
      return; // Job failed, but not a retryable error
    }

    const customerPublicKey = new PublicKey(customerWalletAddress);
    const merchantPublicKey = new PublicKey(merchantWalletAddress);
    const platformPublicKey = new PublicKey(platformWalletAddress);

    const { isValid, reason } = await verifySolanaPayment(
      txHash,
      customerPublicKey,
      merchantPublicKey,
      platformPublicKey,
      expectedMerchantAmountSol,
      expectedPlatformFeeSol
    );

    if (isValid) {
      await prisma.payment.update({
        where: { id: paymentId },
        data: { status: 'SUCCESS' },
      });
      console.log(`Payment ${paymentId} (${txHash}) successfully verified and updated to SUCCESS.`);
      // TODO: Trigger webhook and Socket.IO update here
    } else {
      await prisma.payment.update({
        where: { id: paymentId },
        data: { status: 'FAILED', verificationDetails: reason }, // Store reason for failure
      });
      console.error(`Payment ${paymentId} (${txHash}) verification FAILED: ${reason}`);
      // TODO: Trigger webhook and Socket.IO update here
    }
  } catch (error) {
    console.error(`Error processing payment verification job for ${paymentId} (${txHash}):`, error);
    throw error; // Re-throw to make BullMQ retry the job
  }
}, {
  connection: redisConnection,
  // Optional: Configure job options like attempts, backoff, etc.
  // defaultJobOptions: { attempts: 3, backoff: { type: 'exponential', delay: 1000 } },
});

paymentVerificationWorker.on('failed', (job, _err) => {
  console.error(`Job ${job?.id} failed with error ${_err.message}`);
});

paymentVerificationWorker.on('completed', (job) => {
  console.log(`Job ${job.id} completed.`);
});

// Start the worker (this should ideally be run in a separate process/server)
// paymentVerificationWorker.run(); // Do not call .run() here if it's part of Next.js API route build
