// lib/auth.ts
import crypto from 'crypto';
import { prisma } from "./prisma";
import bcrypt from 'bcrypt';

export function generateRawApiKey() {
  return 'sk_' + crypto.randomBytes(32).toString('hex');
}

// store hashed key in DB for safety
export async function createApiKeyForUser(userId: string) {
  const raw = generateRawApiKey();
  const hash = await bcrypt.hash(raw, 10);
  const record = await prisma.apiKey.create({
    data: { key: hash, userId },
  });
  // return raw key to user (only time shown)
  return { rawKey: raw, recordId: record.id };
}

// validate raw key on incoming request
export async function validateRawApiKey(rawKey: string) {
  // naive: search all keys (small scale); optimize later by storing salt or separate token table
  const keys = await prisma.apiKey.findMany();
  for (const k of keys) {
    const match = await bcrypt.compare(rawKey, k.key);
    if (match) return k;
  }
  return null;
}
