import { randomBytes } from "crypto";
import { prisma } from "@/lib/prisma";
import { getSession } from "next-auth/react";

export default async function handler(req, res) {
  const session = await getSession({ req });
  if (!session) return res.status(401).json({ error: "Unauthorized" });

  const key = "sk_" + randomBytes(24).toString("hex");

  const apiKey = await prisma.apiKey.create({
    data: {
      key,
      user: { connect: { email: session.user.email } }
    }
  });

  res.status(200).json({ apiKey: apiKey.key });
}
