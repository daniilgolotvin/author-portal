"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";

interface PaginationProps {
  basePath: string;
  page: number;
  pageSize: number;
  total: number;
}

export function Pagination({ basePath, page, pageSize, total }: PaginationProps) {
  const searchParams = useSearchParams();
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const canPrev = page > 1;
  const canNext = page < totalPages;

  function buildHref(targetPage: number) {
    const params = new URLSearchParams(searchParams?.toString());
    params.set("page", String(targetPage));
    return `${basePath}?${params.toString()}`;
  }

  if (totalPages <= 1) {
    return null;
  }

  return (
    <div className="flex items-center justify-between">
      <Button asChild variant="outline" size="sm" disabled={!canPrev}>
        <Link href={canPrev ? buildHref(page - 1) : "#"} aria-disabled={!canPrev}>
          Назад
        </Link>
      </Button>
      <span className="text-sm text-muted-foreground">
        Страница {page} из {totalPages}
      </span>
      <Button asChild variant="outline" size="sm" disabled={!canNext}>
        <Link href={canNext ? buildHref(page + 1) : "#"} aria-disabled={!canNext}>
          Далее
        </Link>
      </Button>
    </div>
  );
}
