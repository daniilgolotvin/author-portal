import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db";
import { getAuthSession } from "@/server/auth";
import { renderMarkdownToHtml } from "@/lib/markdown";

const schema = z.object({
  title: z.string().min(1),
  slug: z.string().min(1),
  excerpt: z.string().min(1),
  coverUrl: z.string().url().optional().nullable().or(z.literal("").transform(() => null)),
  contentMarkdown: z.string().min(1),
  status: z.enum(["DRAFT", "PUBLISHED"]),
  priority: z.coerce.number().min(0).max(999).default(0),
  collection: z.string().optional().nullable(),
  meaning: z.string().optional().nullable(),
  tags: z.string().optional().nullable()
});

const normalizeOptional = (value?: string | null) => {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
};

const normalizeTags = (value?: string | null) => {
  if (!value) {
    return null;
  }
  const tags = value
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
  return tags.length ? tags.join(",") : null;
};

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
  const parsed = schema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const existing = await prisma.post.findUnique({
    where: { id: params.id }
  });

  if (!existing) {
    return NextResponse.json({ error: "Post not found" }, { status: 404 });
  }

  const { title, slug, excerpt, coverUrl, contentMarkdown, status, priority } = parsed.data;
  const collection = normalizeOptional(parsed.data.collection);
  const meaning = normalizeOptional(parsed.data.meaning);
  const tags = normalizeTags(parsed.data.tags);
  const contentHtml = renderMarkdownToHtml(contentMarkdown);
  const now = new Date();
  const publishedAt = status === "PUBLISHED" ? existing.publishedAt ?? now : null;

  try {
    const post = await prisma.post.update({
      where: { id: params.id },
      data: {
        title,
        slug,
        excerpt,
        coverUrl: coverUrl ?? null,
        contentMarkdown,
        contentHtml,
        status,
        priority,
        collection,
        meaning,
        tags,
        publishedAt
      }
    });
    return NextResponse.json(post);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Unable to update post" }, { status: 500 });
  }
}

export async function DELETE(_: Request, { params }: RouteContext) {
  const session = await getAuthSession();
  const role = session?.user.role;
  const allowed = role === "AUTHOR" || role === "ADMIN";

  if (!allowed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await prisma.post.delete({
      where: { id: params.id }
    });

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Unable to delete post" }, { status: 500 });
  }
}
