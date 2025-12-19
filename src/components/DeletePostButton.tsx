"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

interface DeletePostButtonProps {
  postId: string;
}

export function DeletePostButton({ postId }: DeletePostButtonProps) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function handleDelete() {
    const confirmed = window.confirm("Удалить публикацию? Действие нельзя отменить.");
    if (!confirmed) return;
    setError(null);
    setIsDeleting(true);
    try {
      const response = await fetch(`/api/admin/posts/${postId}`, {
        method: "DELETE"
      });
      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.error ?? "Не удалось удалить запись");
      }
      router.push("/admin/posts");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Неизвестная ошибка");
      setIsDeleting(false);
    }
  }

  return (
    <div className="flex items-center gap-3">
      {error ? <p className="text-sm text-red-500">{error}</p> : null}
      <Button type="button" variant="outline" onClick={handleDelete} disabled={isDeleting} className="rounded-2xl border-red-200 text-red-600 hover:bg-red-50">
        {isDeleting ? "Удаление..." : "Удалить"}
      </Button>
    </div>
  );
}
