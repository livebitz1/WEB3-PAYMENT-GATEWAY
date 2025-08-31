import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// This is a placeholder implementation. In production, use JWT/cookie/session for auth.
export async function GET(req: Request) {
  // For demo: get email from query param (replace with real auth)
  const { searchParams } = new URL(req.url);
  const email = searchParams.get("email");
  if (!email) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }
  return NextResponse.json({ user: { id: user.id, email: user.email, wallet: user.wallet } }, { status: 200 });
}
