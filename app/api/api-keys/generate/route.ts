import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { generateRawApiKey } from "@/lib/auth";
import bcrypt from "bcrypt";

export async function POST(req: Request) {
  try {
    const { email } = await req.json();
    if (!email) return NextResponse.json({ error: "email required" }, { status: 400 });

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return NextResponse.json({ error: "user not found" }, { status: 404 });

    const raw = generateRawApiKey();
    const hash = await bcrypt.hash(raw, 10);

    await prisma.apiKey.create({
      data: { key: hash, userId: user.id },
    });

    return NextResponse.json({ apiKey: raw }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
