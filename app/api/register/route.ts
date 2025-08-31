import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateRawApiKey } from "@/lib/auth";
import bcrypt from "bcrypt";

export async function POST(req: Request) {
  try {
    const { email, password, wallet } = await req.json();
    if (!email || !password || !wallet) {
      return NextResponse.json({ error: "email, password, and wallet required" }, { status: 400 });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: { email, password: hashedPassword, wallet },
    });

    const rawKey = generateRawApiKey();
    const hash = await bcrypt.hash(rawKey, 10);
    await prisma.apiKey.create({
      data: { key: hash, userId: user.id },
    });

    return NextResponse.json({ apiKey: rawKey, user: { id: user.id, email: user.email, wallet: user.wallet } }, { status: 201 });
  } catch (err) {
    console.error("Registration error:", err);
    return NextResponse.json({ error: "Something went wrong", details: String(err) }, { status: 500 });
  }
}
