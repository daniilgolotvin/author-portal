import Link from "next/link";
import { prisma } from "@/server/db";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

export const metadata = {
  title: "Публикации"
};

const statusLabels = {
  PUBLISHED: "Опубликован",
  DRAFT: "Черновик"
} as const;

export default async function AdminPostsPage() {
  const posts = await prisma.post.findMany({
    orderBy: [{ priority: "desc" }, { updatedAt: "desc" }]
  });

  const formatTags = (tags?: string | null) =>
    tags
      ? tags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean)
      : [];

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.3em] text-primary">Архив</p>
          <h1 className="text-3xl font-bold text-slate-900">Все тексты</h1>
          <p className="text-muted-foreground">Управляйте прозой, черновиками и публикациями.</p>
        </div>
        <Button asChild className="rounded-full px-6">
          <Link href="/admin/posts/create">Добавить текст</Link>
        </Button>
      </div>

      <div className="rounded-3xl border border-white/80 bg-white/90 p-6 shadow-sm shadow-slate-200/70">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Input placeholder="Поиск по названию..." className="h-11 rounded-2xl bg-slate-50/80" />
          <div className="flex gap-3 text-sm text-muted-foreground">
            <button className="rounded-full border border-slate-200 px-4 py-2 hover:text-foreground">Фильтр</button>
            <button className="rounded-full border border-slate-200 px-4 py-2 hover:text-foreground">Сортировка</button>
          </div>
        </div>

        <div className="mt-6 divide-y divide-slate-100">
          {posts.map((post) => (
            <div key={post.id} className="flex flex-col gap-4 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">#{post.id.slice(0, 6)}</p>
                <Link href={`/admin/posts/${post.id}/edit`} className="text-lg font-semibold text-slate-900 hover:text-primary">
                  {post.title}
                </Link>
                <p className="text-sm text-muted-foreground">{post.excerpt}</p>
                <div className="mt-2 flex flex-wrap gap-2 text-xs text-muted-foreground">
                  {post.collection ? <span className="rounded-full bg-slate-100 px-3 py-1">{post.collection}</span> : null}
                  {post.meaning ? <span className="rounded-full bg-slate-100 px-3 py-1">{post.meaning}</span> : null}
                  <span className="rounded-full bg-white px-3 py-1 shadow-inner">Приоритет: {post.priority}</span>
                  {formatTags(post.tags).map((tag) => (
                    <span key={`${post.id}-${tag}`} className="rounded-full bg-primary/10 px-3 py-1 text-primary">
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex flex-col gap-2 text-sm text-muted-foreground sm:text-right">
                <Badge variant={post.status === "PUBLISHED" ? "default" : "secondary"} className="w-fit rounded-full px-3 py-1">
                  {statusLabels[post.status as keyof typeof statusLabels]}
                </Badge>
                <p>Обновлено {post.updatedAt.toLocaleDateString()}</p>
                <div className="flex justify-end gap-2">
                  <Button asChild variant="outline" size="sm" className="rounded-full">
                    <Link href={`/posts/${post.slug}`} target="_blank">
                      Открыть
                    </Link>
                  </Button>
                  <Button asChild size="sm" className="rounded-full">
                    <Link href={`/admin/posts/${post.id}/edit`}>Править</Link>
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
