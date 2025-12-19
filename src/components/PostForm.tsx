"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { marked } from "marked";
import DOMPurify from "dompurify";
import { Bold, Italic, Quote, List, Eye, EyeOff } from "lucide-react";
import { MarkdownCheatsheet } from "@/components/MarkdownCheatsheet";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

const postSchema = z.object({
  title: z.string().min(1),
  slug: z.string().min(1),
  excerpt: z.string().min(1),
  coverUrl: z
    .string()
    .url()
    .optional()
    .or(z.literal("").transform(() => undefined)),
  contentMarkdown: z.string().min(1),
  status: z.enum(["DRAFT", "PUBLISHED"]),
  priority: z.coerce.number().min(0).max(999).default(0),
  collection: z.string().optional(),
  meaning: z.string().optional(),
  tags: z.string().optional()
});

interface PostFormProps {
  className?: string;
  action: string;
  method: "POST" | "PATCH";
  redirectTo?: string;
  storageKey?: string;
  initialData?: {
    title?: string;
    slug?: string;
    excerpt?: string;
    coverUrl?: string | null;
    contentMarkdown?: string;
    status?: "DRAFT" | "PUBLISHED";
    priority?: number;
    collection?: string | null;
    meaning?: string | null;
    tags?: string | null;
  };
}

export function PostForm({ className, action, method, redirectTo = "/admin/posts", storageKey, initialData }: PostFormProps) {
  const router = useRouter();
  const [error, setError] = React.useState<string | null>(null);
  const [successMessage, setSuccessMessage] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [previewMode, setPreviewMode] = React.useState(false);

  const [form, setForm] = React.useState({
    title: initialData?.title ?? "",
    slug: initialData?.slug ?? "",
    excerpt: initialData?.excerpt ?? "",
    coverUrl: initialData?.coverUrl ?? "",
    contentMarkdown: initialData?.contentMarkdown ?? "",
    status: initialData?.status ?? "DRAFT",
    priority: initialData?.priority ?? 0,
    collection: initialData?.collection ?? "",
    meaning: initialData?.meaning ?? "",
    tags: initialData?.tags ?? ""
  });

  const draftKey = storageKey ?? (initialData?.slug ? `post-${initialData.slug}` : "post-draft");
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);

  React.useEffect(() => {
    if (initialData) return;
    const saved = typeof window !== "undefined" ? localStorage.getItem(draftKey) : null;
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setForm((prev) => ({ ...prev, ...parsed }));
      } catch {
        // ignore
      }
    }
  }, [draftKey, initialData]);

  React.useEffect(() => {
    if (initialData && method === "PATCH") return;
    const timeout = setTimeout(() => {
      if (typeof window !== "undefined") {
        localStorage.setItem(draftKey, JSON.stringify(form));
      }
    }, 400);
    return () => clearTimeout(timeout);
  }, [draftKey, form, initialData, method]);

  const previewHtml = React.useMemo(() => {
    const raw = marked.parse(form.contentMarkdown ?? "", { async: false });
    return typeof raw === "string" ? DOMPurify.sanitize(raw) : "";
  }, [form.contentMarkdown]);

  function handleFieldChange<Key extends keyof typeof form>(key: Key, value: (typeof form)[Key]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function applyFormatting(wrapper: { before: string; after?: string }) {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const { selectionStart, selectionEnd, value } = textarea;
    const before = value.slice(0, selectionStart);
    const selected = value.slice(selectionStart, selectionEnd);
    const after = value.slice(selectionEnd);
    const closing = wrapper.after ?? wrapper.before;
    const updated = `${before}${wrapper.before}${selected}${closing}${after}`;
    setForm((prev) => ({ ...prev, contentMarkdown: updated }));
    requestAnimationFrame(() => {
      textarea.focus();
      const newStart = selectionStart + wrapper.before.length;
      const newEnd = selectionEnd + wrapper.before.length;
      textarea.selectionStart = newStart;
      textarea.selectionEnd = newEnd;
    });
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccessMessage(null);
    setIsSubmitting(true);

    const parsed = postSchema.safeParse({
      ...form,
      priority: Number(form.priority)
    });

    if (!parsed.success) {
      setError("Заполните обязательные поля.");
      setIsSubmitting(false);
      return;
    }

    try {
      const response = await fetch(action, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data)
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.error ?? "Не удалось сохранить текст.");
      }

      setSuccessMessage("Текст сохранён.");
      if (typeof window !== "undefined") {
        localStorage.removeItem(draftKey);
      }
      router.push(redirectTo);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Неизвестная ошибка");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className={cn("space-y-6", className)}>
      {error ? (
        <Alert variant="destructive">
          <AlertTitle>Ошибка</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}
      {successMessage ? (
        <Alert>
          <AlertTitle>Готово</AlertTitle>
          <AlertDescription>{successMessage}</AlertDescription>
        </Alert>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[2fr,1fr]">
        <div className="space-y-5 rounded-3xl border border-white/80 bg-white/90 p-6 shadow-sm shadow-slate-200/70">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="title">Заголовок</Label>
              <Input id="title" value={form.title} onChange={(event) => handleFieldChange("title", event.currentTarget.value)} required className="h-12 rounded-2xl border-2 bg-slate-50/70" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="slug">Слаг</Label>
              <Input id="slug" value={form.slug} onChange={(event) => handleFieldChange("slug", event.currentTarget.value)} required className="h-12 rounded-2xl border-2 bg-slate-50/70" />
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="priority">Приоритет</Label>
              <Input id="priority" type="number" min={0} max={999} value={form.priority} onChange={(event) => handleFieldChange("priority", Number(event.currentTarget.value))} className="h-12 rounded-2xl border-2 bg-slate-50/70" />
              <p className="text-xs text-muted-foreground">Более высокое значение поднимает текст в выдаче.</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="collection">Группа/серия</Label>
              <Input id="collection" placeholder="Напр. «Письма»" value={form.collection} onChange={(event) => handleFieldChange("collection", event.currentTarget.value)} className="h-12 rounded-2xl border-2 bg-slate-50/70" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="meaning">Смысл/тон</Label>
              <Input id="meaning" placeholder="Напр. «Ностальгия»" value={form.meaning} onChange={(event) => handleFieldChange("meaning", event.currentTarget.value)} className="h-12 rounded-2xl border-2 bg-slate-50/70" />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="excerpt">Анонс</Label>
            <Textarea id="excerpt" value={form.excerpt} onChange={(event) => handleFieldChange("excerpt", event.currentTarget.value)} required rows={3} className="rounded-2xl border-2 bg-slate-50/70" />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="contentMarkdown">Текст (Markdown)</Label>
              <div className="flex items-center gap-1">
                <button type="button" className="rounded-full p-2 text-muted-foreground transition hover:bg-slate-100" onClick={() => applyFormatting({ before: "**" })} aria-label="Жирный">
                  <Bold className="h-4 w-4" />
                </button>
                <button type="button" className="rounded-full p-2 text-muted-foreground transition hover:bg-slate-100" onClick={() => applyFormatting({ before: "_" })} aria-label="Курсив">
                  <Italic className="h-4 w-4" />
                </button>
                <button type="button" className="rounded-full p-2 text-muted-foreground transition hover:bg-slate-100" onClick={() => applyFormatting({ before: "> ", after: "" })} aria-label="Цитата">
                  <Quote className="h-4 w-4" />
                </button>
                <button type="button" className="rounded-full p-2 text-muted-foreground transition hover:bg-slate-100" onClick={() => applyFormatting({ before: "- ", after: "" })} aria-label="Список">
                  <List className="h-4 w-4" />
                </button>
                <button type="button" className="rounded-full p-2 text-muted-foreground transition hover:bg-slate-100" onClick={() => setPreviewMode((prev) => !prev)} aria-label="Превью">
                  {previewMode ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <MarkdownCheatsheet />
            {previewMode ? (
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                <div className="prose prose-sm max-w-none text-slate-700">
                  <div dangerouslySetInnerHTML={{ __html: previewHtml }} />
                </div>
              </div>
            ) : (
              <Textarea id="contentMarkdown" ref={textareaRef} value={form.contentMarkdown} onChange={(event) => handleFieldChange("contentMarkdown", event.currentTarget.value)} required rows={14} className="rounded-2xl border-2 bg-slate-50/70" />
            )}
          </div>
        </div>
        <div className="space-y-5">
          <div className="rounded-3xl border border-white/80 bg-white/90 p-6 shadow-sm">
            <div className="space-y-2">
              <Label htmlFor="status">Статус публикации</Label>
              <select id="status" value={form.status} onChange={(event) => handleFieldChange("status", event.currentTarget.value as "DRAFT" | "PUBLISHED")} className="h-12 w-full rounded-2xl border-2 bg-slate-50/70 px-3 text-sm">
                <option value="DRAFT">Черновик</option>
                <option value="PUBLISHED">Опубликовано</option>
              </select>
            </div>
            <div className="space-y-2 pt-4">
              <Label htmlFor="coverUrl">Ссылка на обложку</Label>
              <Input id="coverUrl" type="url" value={form.coverUrl} placeholder="https://example.com/cover.jpg" onChange={(event) => handleFieldChange("coverUrl", event.currentTarget.value)} className="h-12 rounded-2xl border-2 bg-slate-50/70" />
            </div>
            <div className="space-y-2 pt-4">
              <Label htmlFor="tags">Теги (через запятую)</Label>
              <Input id="tags" placeholder="Город, Память, Диалог" value={form.tags} onChange={(event) => handleFieldChange("tags", event.currentTarget.value)} className="h-12 rounded-2xl border-2 bg-slate-50/70" />
              <p className="text-xs text-muted-foreground">Используйте теги для тонкой группировки и фильтрации.</p>
            </div>
          </div>
          <Button type="submit" disabled={isSubmitting} className="w-full rounded-2xl py-6 text-base font-semibold shadow-lg shadow-primary/40">
            {isSubmitting ? "Сохраняю..." : "Сохранить"}
          </Button>
        </div>
      </div>
    </form>
  );
}
