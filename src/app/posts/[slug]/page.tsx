import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, Clock3 } from "lucide-react";
import { prisma } from "@/server/db";
import { Badge } from "@/components/ui/badge";
import { ReadingShell } from "@/components/ReadingShell";

interface PostPageProps {
  params: { slug: string };
}

export async function generateMetadata({ params }: PostPageProps): Promise<Metadata> {
  const post = await prisma.post.findFirst({
    where: { slug: params.slug, status: "PUBLISHED" }
  });

  if (!post) {
    return {
      title: "Запись не найдена"
    };
  }

  return {
    title: post.title,
    description: post.excerpt
  };
}

export default async function PostPage({ params }: PostPageProps) {
  const post = await prisma.post.findFirst({
    where: { slug: params.slug, status: "PUBLISHED" }
  });

  if (!post) {
    notFound();
  }
  const tags = post.tags
    ? post.tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean)
    : [];

  return (
    <article className="space-y-8">
      <div className="space-y-4 rounded-3xl border border-white/80 bg-white/90 px-8 py-10 shadow-sm shadow-slate-200/70">
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <Link href="/posts" className="inline-flex items-center gap-1 text-primary">
            <ArrowLeft className="h-4 w-4" />
            Все тексты
          </Link>
          <span>·</span>
          <span>{post.publishedAt ? new Date(post.publishedAt).toLocaleDateString() : "Не опубликовано"}</span>
        </div>
        <Badge variant="secondary" className="rounded-full px-4 py-1 text-xs">
          {post.status === "PUBLISHED" ? "Опубликовано" : "Черновик"}
        </Badge>
        <h1 className="text-5xl font-bold leading-tight text-slate-900">{post.title}</h1>
        <p className="text-lg text-muted-foreground">{post.excerpt}</p>
        <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
          {post.collection ? <span className="rounded-full bg-slate-100 px-3 py-1">{post.collection}</span> : null}
          {post.meaning ? <span className="rounded-full bg-slate-100 px-3 py-1">{post.meaning}</span> : null}
          <span className="rounded-full bg-white px-3 py-1 shadow-inner">Приоритет: {post.priority}</span>
          {tags.map((tag) => (
            <span key={tag} className="rounded-full bg-primary/10 px-3 py-1 text-primary">
              #{tag}
            </span>
          ))}
        </div>
        {post.coverUrl ? (
          <div className="relative aspect-[16/9] overflow-hidden rounded-3xl bg-slate-100">
            <Image src={post.coverUrl} alt={post.title} fill sizes="(min-width: 1024px) 960px, 100vw" className="object-cover" priority />
          </div>
        ) : null}
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <Clock3 className="h-4 w-4" />
          Обновлено {new Date(post.updatedAt).toLocaleDateString()}
        </div>
      </div>
      <ReadingShell contentHtml={post.contentHtml} />
    </article>
  );
}
