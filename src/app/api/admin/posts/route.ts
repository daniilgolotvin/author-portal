import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/db";
import { getAuthSession } from "@/server/auth";
import { renderMarkdownToHtml } from "@/lib/markdown";

const schema = z.object({
  title: z.string().min(1),
  slug: z.string().min(1),
  excerpt: z.string().min(1),
  coverUrl: z.string().url().optional().or(z.literal("").transform(() => undefined)),
  contentMarkdown: z.string().min(1),
  status: z.enum(["DRAFT", "PUBLISHED"]),
  priority: z.coerce.number().min(0).max(999).default(0),
  collection: z.string().optional(),
  meaning: z.string().optional(),
  tags: z.string().optional()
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

export async function POST(request: Request) {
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

  const { title, slug, excerpt, coverUrl, contentMarkdown, status, priority } = parsed.data;
  const collection = normalizeOptional(parsed.data.collection);
  const meaning = normalizeOptional(parsed.data.meaning);
  const tags = normalizeTags(parsed.data.tags);

  try {
    const contentHtml = renderMarkdownToHtml(contentMarkdown);
    const now = new Date();
    const post = await prisma.post.create({
      data: {
        title,
        slug,
        excerpt,
        coverUrl,
        contentMarkdown,
        contentHtml,
        status,
        priority,
        collection,
        meaning,
        tags,
        publishedAt: status === "PUBLISHED" ? now : null,
        authorId: session?.user.id
      }
    });
    return NextResponse.json(post, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Unable to create post" }, { status: 500 });
  }
}
