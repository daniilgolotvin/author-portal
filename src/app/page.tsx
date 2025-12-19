import Image from "next/image";
import Link from "next/link";
import { ArrowRight, PenLine, CalendarDays, HeartHandshake } from "lucide-react";
import { prisma } from "@/server/db";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const formatTags = (tags?: string | null) =>
  tags
    ? tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean)
    : [];

const formatNumber = (value: number) => new Intl.NumberFormat("ru-RU").format(value);

export default async function HomePage() {
  const [posts, totalPublished, collectionEntries, lettersCount] = await Promise.all([
    prisma.post.findMany({
      where: { status: "PUBLISHED" },
      orderBy: [{ priority: "desc" }, { publishedAt: "desc" }, { updatedAt: "desc" }],
      take: 6
    }),
    prisma.post.count({ where: { status: "PUBLISHED" } }),
    prisma.post.findMany({
      where: { status: "PUBLISHED", NOT: { collection: null } },
      select: { collection: true }
    }),
    prisma.contactMessage.count()
  ]);

  const collectionCount = new Set(collectionEntries.map((item) => item.collection?.trim()).filter(Boolean)).size;

  const stats = [
    { label: "Публикаций", value: formatNumber(totalPublished), hint: "за всё время" },
    { label: "Коллекций", value: formatNumber(collectionCount), hint: "серий текста" },
    { label: "Писем читателей", value: formatNumber(lettersCount), hint: "в диалоге" }
  ];

  return (
    <div className="space-y-12">
      <section className="glass-card grid gap-10 px-8 py-10 md:grid-cols-[2fr,1fr]">
        <div className="space-y-6">
          <Badge variant="secondary" className="inline-flex rounded-full px-3 py-1 text-xs uppercase tracking-wider">
            Журнал авторской прозы
          </Badge>
          <div className="space-y-4">
            <h1 className="text-4xl font-bold leading-tight text-slate-900 sm:text-5xl">
              Проза о городе, памяти и людях, написанная в одном дыхании.
            </h1>
            <p className="text-lg text-muted-foreground">
              Здесь я собираю рассказы, письма и дневниковые записи. Каждая публикация — попытка поймать настроение
              момента, зафиксировать небольшую историю и поделиться с читателем.
            </p>
            <Button asChild variant="secondary" size="lg" className="rounded-full bg-primary/10 px-6 text-base font-semibold text-primary">
              <Link href="/support">
                Поддержать проект
                <HeartHandshake className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
          <div className="flex flex-wrap gap-4">
            <Button asChild size="lg" className="rounded-full px-6 text-base font-semibold shadow-lg shadow-primary/30">
              <Link href="/posts">
                Читать тексты
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="rounded-full border-2 px-6 text-base font-semibold">
              <Link href="/contact">Написать автору</Link>
            </Button>
          </div>
          <div className="grid gap-4 pt-4 sm:grid-cols-3">
            {stats.map((stat, index) => (
              <div
                key={stat.label}
                className={cn(
                  "group relative overflow-hidden rounded-2xl border border-white/70 bg-white/80 p-4 shadow-sm shadow-slate-200/70 animate-soft-bounce",
                  index === 1 ? "animation-delay-200" : "",
                  index === 2 ? "animation-delay-400" : ""
                )}
              >
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 transition group-hover:opacity-100" />
                <div className="relative space-y-1">
                  <p className="text-3xl font-semibold text-slate-900">{stat.value}</p>
                  <p className="text-xs uppercase tracking-widest text-primary">{stat.label}</p>
                  <p className="text-xs text-muted-foreground/80">{stat.hint}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-6 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <PenLine className="h-4 w-4 text-primary" />
              Новые рассказы каждую неделю
            </div>
            <div className="flex items-center gap-2">
              <CalendarDays className="h-4 w-4 text-primary" />
              В коллекции {posts.length} публикаций
            </div>
          </div>
        </div>
        <div className="rounded-3xl border border-slate-100 bg-gradient-to-br from-white to-slate-50 p-8 shadow-inner">
          <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Последний пост</p>
          {posts.length ? (
            <div className="mt-6 space-y-6">
              {posts[0].coverUrl ? (
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-slate-100">
                  <Image src={posts[0].coverUrl} alt={posts[0].title} fill sizes="(min-width: 768px) 320px, 100vw" className="object-cover" priority />
                </div>
              ) : null}
              <h3 className="text-2xl font-bold leading-snug text-slate-900">{posts[0].title}</h3>
              <p className="text-muted-foreground">{posts[0].excerpt}</p>
              <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                {posts[0].collection ? <span className="rounded-full bg-slate-100 px-3 py-1">{posts[0].collection}</span> : null}
                {posts[0].meaning ? <span className="rounded-full bg-slate-100 px-3 py-1">{posts[0].meaning}</span> : null}
                <span className="rounded-full bg-white px-3 py-1 shadow-inner">Приоритет: {posts[0].priority}</span>
                {formatTags(posts[0].tags).map((tag) => (
                  <span key={`${posts[0].id}-${tag}`} className="rounded-full bg-primary/10 px-3 py-1 text-primary">
                    #{tag}
                  </span>
                ))}
              </div>
              <div className="flex flex-col gap-3 text-sm text-muted-foreground/80">
                <div>Статус: {posts[0].status === "PUBLISHED" ? "Опубликован" : "Черновик"}</div>
                {posts[0].publishedAt ? (
                  <div>Обновлено: {new Date(posts[0].publishedAt).toLocaleDateString()}</div>
                ) : null}
              </div>
              <Button asChild className="w-full rounded-2xl">
                <Link href={`/posts/${posts[0].slug}`}>Перейти к записи</Link>
              </Button>
            </div>
          ) : (
            <p className="mt-4 text-muted-foreground">Скоро появится новая история.</p>
          )}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-primary">Свежее</p>
            <h2 className="text-3xl font-bold text-slate-900">Новые тексты</h2>
          </div>
          <Link href="/posts" className="text-sm font-semibold text-primary hover:underline">
            Весь архив →
          </Link>
        </div>
        {posts.length === 0 ? (
          <p className="text-muted-foreground">Пока нет текстов.</p>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {posts.map((post) => (
              <article key={post.id} className="rounded-3xl border border-white/70 bg-white/90 p-6 shadow-sm shadow-slate-200/70 transition hover:-translate-y-1 hover:shadow-xl">
                <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {post.status === "PUBLISHED" ? (
                    <span className="flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-primary">Опубликовано</span>
                  ) : (
                    <span className="flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-amber-600">Черновик</span>
                  )}
                  {post.publishedAt ? <span>{new Date(post.publishedAt).toLocaleDateString()}</span> : null}
                </div>
                {post.coverUrl ? (
                  <div className="relative mt-4 aspect-[4/3] overflow-hidden rounded-2xl bg-slate-100">
                    <Image src={post.coverUrl} alt={post.title} fill sizes="(min-width: 768px) 320px, 100vw" className="object-cover" />
                  </div>
                ) : null}
                <Link href={`/posts/${post.slug}`}>
                  <h3 className="mt-4 text-2xl font-semibold text-slate-900">{post.title}</h3>
                </Link>
                <p className="mt-3 text-muted-foreground">{post.excerpt}</p>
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
                <div className="mt-6 flex items-center justify-between text-sm font-semibold text-primary">
                  Читать текст
                  <ArrowRight className="h-4 w-4" />
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
