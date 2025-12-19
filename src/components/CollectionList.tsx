"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronDown, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";

interface CollectionPost {
  id: string;
  title: string;
  slug: string;
  publishedAt: string | null;
  meaning: string | null;
}

export interface CollectionGroup {
  name: string;
  count: number;
  posts: CollectionPost[];
}

interface CollectionListProps {
  groups: CollectionGroup[];
}

export function CollectionList({ groups }: CollectionListProps) {
  const [openGroup, setOpenGroup] = React.useState(() => groups[0]?.name ?? null);

  function toggleGroup(name: string) {
    setOpenGroup((prev) => (prev === name ? null : name));
  }

  if (!groups.length) {
    return <p className="text-sm text-muted-foreground">Ещё нет серий.</p>;
  }

  return (
    <div className="space-y-3">
      {groups.map((group) => {
        const isOpen = openGroup === group.name;
        return (
          <div key={group.name} className="overflow-hidden rounded-3xl border border-white/80 bg-white/95 shadow-sm shadow-slate-200/50 transition hover:-translate-y-1 hover:shadow-lg">
            <button
              type="button"
              onClick={() => toggleGroup(group.name)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between px-6 py-4 text-left transition-colors hover:bg-slate-50"
            >
              <div>
                <p className="text-base font-semibold text-slate-900">{group.name}</p>
                <p className="text-xs text-muted-foreground">{group.count} текстов</p>
              </div>
              <ChevronDown className={cn("h-4 w-4 transition", isOpen ? "rotate-180 text-primary" : "text-muted-foreground")} />
            </button>
            {isOpen ? (
              <div className="border-t border-slate-100 px-6 py-4 animate-fade-in">
                <ul className="space-y-3">
                  {group.posts.map((post) => (
                    <li key={post.id} className="flex flex-col gap-1 border-b border-dashed border-slate-100 pb-3 last:border-none last:pb-0">
                      <div className="flex items-center justify-between gap-3">
                        <Link href={`/posts/${post.slug}`} className="text-sm font-semibold text-slate-900 hover:text-primary">
                          {post.title}
                        </Link>
                        <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" />
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {post.meaning ?? "Без жанра"} ·{" "}
                        {post.publishedAt ? new Date(post.publishedAt).toLocaleDateString("ru-RU", { day: "2-digit", month: "short", year: "numeric" }) : "—"}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
