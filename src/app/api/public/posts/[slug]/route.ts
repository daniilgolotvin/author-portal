import { NextResponse } from "next/server";
import { prisma } from "@/server/db";

interface RouteContext {
  params: { slug: string };
}

export async function GET(_: Request, { params }: RouteContext) {
  const post = await prisma.post.findFirst({
    where: { slug: params.slug, status: "PUBLISHED" },
    select: {
      id: true,
      slug: true,
      title: true,
      excerpt: true,
      contentHtml: true,
      coverUrl: true,
      publishedAt: true,
      updatedAt: true,
      priority: true,
      collection: true,
      meaning: true,
      tags: true
    }
  });

  if (!post) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json(post);
}
