import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db";
import { getAuthSession } from "@/server/auth";

const bodySchema = z.object({
  handled: z.boolean()
});

interface RouteContext {
  params: { id: string };
}

export async function PATCH(request: Request, { params }: RouteContext) {
  const session = await getAuthSession();
  const role = session?.user.role;
  const allowed = role === "AUTHOR" || role === "ADMIN";

  if (!allowed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const json = await request.json().catch(() => null);
  const parsed = bodySchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  try {
    const updated = await prisma.contactMessage.update({
      where: { id: params.id },
      data: { handled: parsed.data.handled }
    });
    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json({ error: "Message not found" }, { status: 404 });
  }
}
