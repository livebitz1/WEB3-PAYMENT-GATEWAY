import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  // For demo: get user email from query param (replace with JWT/session in production)
  const { searchParams } = new URL(req.url);
  const email = searchParams.get("email");
  if (!email) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });
  const apiKeys = await prisma.apiKey.findMany({ where: { userId: user.id } });
  return NextResponse.json({ apiKeys }, { status: 200 });
}
