import { prisma } from "@/server/db";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export const metadata = {
  title: "Обзор редакции"
};

const statusLabels = {
  PUBLISHED: "Опубликован",
  DRAFT: "Черновик"
} as const;

export default async function AdminDashboardPage() {
  const [draftCount, publishedCount, messagesUnhandled, latestPosts, publishedHistory, totalMessages] = await Promise.all([
    prisma.post.count({ where: { status: "DRAFT" } }),
    prisma.post.count({ where: { status: "PUBLISHED" } }),
    prisma.contactMessage.count({ where: { handled: false } }),
    prisma.post.findMany({
      orderBy: [{ priority: "desc" }, { updatedAt: "desc" }],
      take: 4
    }),
    prisma.post.findMany({
      where: { status: "PUBLISHED", NOT: { publishedAt: null } },
      select: { publishedAt: true },
      orderBy: { publishedAt: "asc" }
    }),
    prisma.contactMessage.count()
  ]);

  const stats = [
    { label: "Черновики", value: draftCount, hint: "Нужно дописать" },
    { label: "Опубликовано", value: publishedCount, hint: "На сайте" },
    { label: "Новых сообщений", value: messagesUnhandled, hint: "Ждут ответа" }
  ];

  const monthlyTotals = publishedHistory.reduce<Record<string, number>>((acc, post) => {
    if (!post.publishedAt) return acc;
    const key = `${post.publishedAt.getFullYear()}-${post.publishedAt.getMonth() + 1}`;
    acc[key] = (acc[key] ?? 0) + 1;
    return acc;
  }, {});

  const months = Array.from({ length: 6 }).map((_, index) => {
    const date = new Date();
    date.setMonth(date.getMonth() - (5 - index));
    const key = `${date.getFullYear()}-${date.getMonth() + 1}`;
    const label = date.toLocaleDateString("ru-RU", { month: "short" });
    return { label, value: monthlyTotals[key] ?? 0 };
  });
  const publishedTotal = months.reduce((sum, month) => sum + month.value, 0);
  const averagePublished = months.length ? publishedTotal / months.length : 0;
  const peakMonth = months.reduce((max, current) => (current.value > max.value ? current : max), months[0] ?? { label: "-", value: 0 });

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <p className="text-sm uppercase tracking-[0.3em] text-primary">Редакция</p>
        <h1 className="text-3xl font-bold text-slate-900">Обзор мастерской</h1>
        <p className="text-muted-foreground">Следите за прозой в работе, опубликованными текстами и отзывами читателей.</p>
      </header>

      <div className="grid gap-4 md:grid-cols-3">
        {stats.map((item) => (
          <div key={item.label} className="rounded-3xl border border-white/80 bg-white/90 p-6 shadow-sm shadow-slate-200/70">
            <p className="text-sm text-muted-foreground">{item.hint}</p>
            <p className="mt-3 text-4xl font-bold text-slate-900">{item.value}</p>
            <p className="text-sm font-semibold text-slate-600">{item.label}</p>
          </div>
        ))}
      </div>

      <section className="rounded-3xl border border-white/80 bg-white/90 p-6 shadow-sm shadow-slate-200/70">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-primary">Динамика</p>
            <h2 className="text-2xl font-semibold text-slate-900">Публикации за 6 месяцев</h2>
          </div>
          <div className="text-sm text-muted-foreground">Всего сообщений от читателей: {totalMessages}</div>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-[2fr,1fr]">
          <div className="flex items-end gap-3 rounded-2xl bg-slate-50/80 p-4">
            {months.map((month) => (
              <div key={month.label} className="flex flex-1 flex-col items-center gap-2">
                <div className="flex h-32 w-full items-end rounded-xl bg-white p-1 shadow-inner">
                  <div className="w-full rounded-lg bg-primary/70 transition" style={{ height: `${month.value * 20}px` }} />
                </div>
                <span className="text-xs font-semibold text-muted-foreground">{month.label}</span>
                <span className="text-xs text-slate-900">{month.value}</span>
              </div>
            ))}
          </div>
          <div className="space-y-4 rounded-2xl border border-slate-100 bg-white p-4">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-primary">Среднее</p>
              <p className="text-2xl font-bold text-slate-900">{averagePublished.toFixed(1)}</p>
              <p className="text-sm text-muted-foreground">текста в месяц</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-primary">Самый продуктивный месяц</p>
              <p className="text-lg font-semibold text-slate-900">{peakMonth.label}</p>
            </div>
            <Button asChild variant="outline" className="w-full rounded-2xl">
              <Link href="/rss.xml" target="_blank">
                Экспортировать RSS
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-slate-900">Последние посты</h2>
            <p className="text-sm text-muted-foreground">Быстрый доступ к последним историям.</p>
          </div>
          <Button asChild className="rounded-full px-6">
            <Link href="/admin/posts/create">Новый текст</Link>
          </Button>
        </div>
        <div className="rounded-3xl border border-white/80 bg-white/90 shadow-sm shadow-slate-200/70">
          {latestPosts.length === 0 ? (
            <p className="p-6 text-muted-foreground">Ещё нет публикаций.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {latestPosts.map((post) => (
                <div key={post.id} className="flex flex-col gap-4 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{post.updatedAt.toLocaleDateString()}</p>
                  <Link href={`/admin/posts/${post.id}/edit`} className="text-lg font-semibold text-slate-900 hover:text-primary">
                    {post.title}
                  </Link>
                  <p className="text-sm text-muted-foreground">{post.excerpt}</p>
                  <div className="mt-2 flex flex-wrap gap-2 text-xs text-muted-foreground">
                    {post.collection ? <span className="rounded-full bg-slate-100 px-3 py-1">{post.collection}</span> : null}
                    {post.meaning ? <span className="rounded-full bg-slate-100 px-3 py-1">{post.meaning}</span> : null}
                    <span className="rounded-full bg-white px-3 py-1 shadow-inner">Приоритет: {post.priority}</span>
                  </div>
                </div>
                  <div className="flex items-center gap-3">
                    <Badge variant={post.status === "PUBLISHED" ? "default" : "secondary"} className="rounded-full px-3 py-1">
                      {statusLabels[post.status as keyof typeof statusLabels]}
                    </Badge>
                    <Button asChild variant="outline" size="sm" className="rounded-full">
                      <Link href={`/admin/posts/${post.id}/edit`}>Править</Link>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
