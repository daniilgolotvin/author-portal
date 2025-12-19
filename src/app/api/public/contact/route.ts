import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db";

const schema = z.object({
  name: z.string().optional(),
  email: z.string().email(),
  body: z.string().min(10)
});

export async function POST(request: Request) {
  const json = await request.json().catch(() => null);
  const parsed = schema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const { name, email, body } = parsed.data;

  const message = await prisma.contactMessage.create({
    data: {
      name,
      email,
      body
    }
  });

  console.log("New contact message", {
    id: message.id,
    email: message.email,
    name: message.name,
    createdAt: message.createdAt.toISOString()
  });

  return NextResponse.json({ success: true });
}
