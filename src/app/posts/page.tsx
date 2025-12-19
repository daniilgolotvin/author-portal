import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/server/db";
import { Pagination } from "@/components/Pagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CollectionList, type CollectionGroup } from "@/components/CollectionList";
import { PostsSearch } from "@/components/PostsSearch";

const PAGE_SIZE = 8;

export const metadata: Metadata = {
  title: "Публикации"
};

interface PostsPageProps {
  searchParams?: Record<string, string | string[] | undefined>;
}

const formatTags = (raw?: string | null) =>
  raw
    ? raw
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean)
    : [];

const unique = <T,>(values: (T | null | undefined)[]) => Array.from(new Set(values.filter(Boolean) as T[]));

export default async function PostsPage({ searchParams }: PostsPageProps) {
  const pageParam = typeof searchParams?.page === "string" ? searchParams?.page : Array.isArray(searchParams?.page) ? searchParams?.page[0] : undefined;
  const page = Math.max(1, Number.parseInt(pageParam ?? "1", 10) || 1);
  const activeCollection = typeof searchParams?.collection === "string" ? searchParams.collection : undefined;
  const activeMeaning = typeof searchParams?.meaning === "string" ? searchParams.meaning : undefined;
  const activeTag = typeof searchParams?.tag === "string" ? searchParams.tag : undefined;
  const query = typeof searchParams?.q === "string" ? searchParams.q.trim() : undefined;

  const where: Prisma.PostWhereInput = {
    status: "PUBLISHED",
    ...(activeCollection ? { collection: activeCollection } : {}),
    ...(activeMeaning ? { meaning: activeMeaning } : {}),
    ...(activeTag ? { tags: { contains: activeTag, mode: "insensitive" } } : {}),
    ...(query
      ? {
          OR: [
            { title: { contains: query, mode: "insensitive" } },
            { excerpt: { contains: query, mode: "insensitive" } }
          ]
        }
      : {})
  };

  const [posts, total, metadataSources, groupedRecords] = await Promise.all([
    prisma.post.findMany({
      where,
      orderBy: [{ priority: "desc" }, { publishedAt: "desc" }, { updatedAt: "desc" }],
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE
    }),
    prisma.post.count({ where }),
    prisma.post.findMany({
      where: { status: "PUBLISHED" },
      select: { collection: true, meaning: true, tags: true }
    }),
    prisma.post.findMany({
      where: { status: "PUBLISHED" },
      orderBy: [{ priority: "desc" }, { publishedAt: "desc" }],
      select: { id: true, title: true, slug: true, collection: true, meaning: true, publishedAt: true }
    })
  ]);

  const collectionGroups: CollectionGroup[] = Object.values(
    groupedRecords.reduce<Record<string, CollectionGroup>>((acc, record) => {
      const key = record.collection?.trim() || "Отдельные тексты";
      if (!acc[key]) {
        acc[key] = { name: key, count: 0, posts: [] };
      }
      acc[key].count += 1;
      acc[key].posts.push({
        id: record.id,
        title: record.title,
        slug: record.slug,
        meaning: record.meaning,
        publishedAt: record.publishedAt ? record.publishedAt.toISOString() : null
      });
      return acc;
    }, {})
  ).sort((a, b) => b.count - a.count);

  const collections = unique(metadataSources.map((item) => item.collection));
  const meanings = unique(metadataSources.map((item) => item.meaning));
  const tags = unique(
    metadataSources.flatMap((item) => (item.tags ? item.tags.split(",").map((tag) => tag.trim()).filter(Boolean) : []))
  );
  const hasFilters = Boolean(activeCollection || activeMeaning || activeTag);

  const buildHref = (key: "collection" | "meaning" | "tag", value: string) => {
    const params = new URLSearchParams();
    Object.entries(searchParams ?? {}).forEach(([paramKey, paramValue]) => {
      if (paramKey === key || paramKey === "page") {
        return;
      }
      const val = Array.isArray(paramValue) ? paramValue[0] : paramValue;
      if (val) {
        params.set(paramKey, val);
      }
    });
    const isActive =
      (key === "collection" && activeCollection === value) ||
      (key === "meaning" && activeMeaning === value) ||
      (key === "tag" && activeTag === value);
    if (!isActive) {
      params.set(key, value);
    }
    const query = params.toString();
    return query ? `/posts?${query}` : "/posts";
  };

  return (
    <div className="space-y-10">
      <section className="space-y-3">
        <p className="text-sm uppercase tracking-[0.3em] text-primary">Опубликовано</p>
        <h1 className="text-4xl font-bold text-slate-900">Лента прозы</h1>
        <p className="text-lg text-muted-foreground">Истории, письма и миниатюры о людях, улицах и времени. Всё, что формирует мою авторскую прозу.</p>
      </section>

      <PostsSearch />

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-primary">Серии</p>
            <h2 className="text-2xl font-semibold text-slate-900">Коллекции текстов</h2>
            <p className="text-sm text-muted-foreground">Разверните раздел, чтобы увидеть подборку публикаций внутри.</p>
          </div>
        </div>
        <CollectionList groups={collectionGroups} />
      </section>

      <section className="space-y-4 rounded-3xl border border-white/80 bg-white/90 p-6 shadow-sm shadow-slate-200/70">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-semibold text-slate-900">Фильтры по сериям и смыслам</p>
          {hasFilters ? (
            <Button asChild variant="ghost" size="sm" className="text-primary">
              <Link href="/posts">Сбросить</Link>
            </Button>
          ) : null}
        </div>
        <div className="space-y-3 text-sm text-muted-foreground">
          {collections.length ? (
            <div className="flex flex-wrap gap-2">
              {collections.map((collection) => (
                <Link
                  key={collection}
                  href={buildHref("collection", collection)}
                  className={`rounded-full px-4 py-1 transition ${activeCollection === collection ? "bg-primary text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
                >
                  {collection}
                </Link>
              ))}
            </div>
          ) : null}
          {meanings.length ? (
            <div className="flex flex-wrap gap-2">
              {meanings.map((meaning) => (
                <Link
                  key={meaning}
                  href={buildHref("meaning", meaning)}
                  className={`rounded-full px-4 py-1 transition ${activeMeaning === meaning ? "bg-primary text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
                >
                  {meaning}
                </Link>
              ))}
            </div>
          ) : null}
          {tags.length ? (
            <div className="flex flex-wrap gap-2">
              {tags.map((tag) => (
                <Link
                  key={tag}
                  href={buildHref("tag", tag)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition ${activeTag === tag ? "bg-primary text-white" : "bg-primary/10 text-primary hover:bg-primary/20"}`}
                >
                  #{tag}
                </Link>
              ))}
            </div>
          ) : null}
        </div>
      </section>

      {collectionGroups.length ? (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.2em] text-primary">Навигатор</p>
              <h2 className="text-2xl font-semibold text-slate-900">Избранные серии</h2>
            </div>
            <Link href="/posts" className="text-sm font-semibold text-primary hover:underline">
              Все коллекции →
            </Link>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {collectionGroups.slice(0, 3).map((group) => (
              <div key={group.name} className="rounded-3xl bg-gradient-to-br from-white via-slate-50 to-slate-100 p-6 shadow-inner">
                <p className="text-sm text-muted-foreground">Серия</p>
                <h3 className="text-xl font-semibold text-slate-900">{group.name}</h3>
                <p className="text-sm text-muted-foreground">{group.count} публикаций</p>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {posts.length === 0 ? (
        <p className="text-muted-foreground">Пока нет опубликованных записей.</p>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {posts.map((post) => (
            <article key={post.id} className="flex h-full flex-col rounded-3xl border border-white/80 bg-white/90 p-6 shadow-sm shadow-slate-200/70 transition hover:-translate-y-1 hover:shadow-xl">
              <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                <Badge variant="secondary" className="rounded-full px-3 py-1 text-xs">Рассказ</Badge>
                {post.publishedAt ? <span>{new Date(post.publishedAt).toLocaleDateString()}</span> : null}
              </div>
              {post.coverUrl ? (
                <div className="relative mt-4 aspect-[4/3] overflow-hidden rounded-2xl bg-slate-100">
                  <Image src={post.coverUrl} alt={post.title} fill sizes="(min-width: 768px) 320px, 100vw" className="object-cover" />
                </div>
              ) : null}
              <Link href={`/posts/${post.slug}`} className="mt-4 text-2xl font-semibold text-slate-900 hover:text-primary">
                {post.title}
              </Link>
              <p className="mt-3 flex-1 text-muted-foreground">{post.excerpt}</p>
              <div className="mt-3 flex flex-wrap gap-2 text-xs text-muted-foreground">
                {post.collection ? <span className="rounded-full bg-slate-100 px-3 py-1">{post.collection}</span> : null}
                {post.meaning ? <span className="rounded-full bg-slate-100 px-3 py-1">{post.meaning}</span> : null}
                <span className="rounded-full bg-white px-3 py-1 shadow-inner">Приоритет: {post.priority}</span>
                {formatTags(post.tags).map((tag) => (
                  <span key={`${post.id}-${tag}`} className="rounded-full bg-primary/10 px-3 py-1 text-primary">
                    #{tag}
                  </span>
                ))}
              </div>
              <div className="mt-6 text-sm font-semibold text-primary">Читать далее →</div>
            </article>
          ))}
        </div>
      )}

      <Pagination basePath="/posts" page={page} pageSize={PAGE_SIZE} total={total} />
    </div>
  );
}
