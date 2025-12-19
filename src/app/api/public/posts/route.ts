import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/server/db";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const collection = searchParams.get("collection") ?? undefined;
  const meaning = searchParams.get("meaning") ?? undefined;
  const tag = searchParams.get("tag") ?? undefined;

  const where: Prisma.PostWhereInput = {
    status: "PUBLISHED",
    ...(collection ? { collection } : {}),
    ...(meaning ? { meaning } : {}),
    ...(tag ? { tags: { contains: tag, mode: "insensitive" } } : {})
  };

  const posts = await prisma.post.findMany({
    where,
    orderBy: [{ priority: "desc" }, { publishedAt: "desc" }, { updatedAt: "desc" }],
    select: {
      id: true,
      slug: true,
      title: true,
      excerpt: true,
      coverUrl: true,
      publishedAt: true,
      updatedAt: true,
      priority: true,
      collection: true,
      meaning: true,
      tags: true
    }
  });

  return NextResponse.json(posts);
}
