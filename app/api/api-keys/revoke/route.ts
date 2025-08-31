import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const { apiKeyId, email } = await req.json();
  if (!apiKeyId || !email) return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });
  const apiKey = await prisma.apiKey.findUnique({ where: { id: apiKeyId } });
  if (!apiKey || apiKey.userId !== user.id) return NextResponse.json({ error: "API key not found or unauthorized" }, { status: 404 });
  await prisma.apiKey.delete({ where: { id: apiKeyId } });
  return NextResponse.json({ success: true }, { status: 200 });
}
