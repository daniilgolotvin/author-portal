"use client";

import * as React from "react";
import { z } from "zod";
import { Mail, Clock3 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

const contactSchema = z.object({
  name: z.string().optional(),
  email: z.string().email(),
  body: z.string().min(10).max(500)
});

const faqs = [
  {
    question: "Как быстро вы отвечаете?",
    answer: "Обычно в течение 24 часов. Если требуется больше информации, напишу об этом в ответе."
  },
  {
    question: "Можно ли прислать рукопись?",
    answer: "Да, прикрепите ссылку на Google Docs или Notion и кратко опишите идею."
  },
  {
    question: "Вы выступаете на мероприятиях?",
    answer: "Да, я открыто к сотрудничеству. Укажите дату и формат события."
  }
];

export function ContactForm() {
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [success, setSuccess] = React.useState(false);
  const [messageLength, setMessageLength] = React.useState(0);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);

    const formData = new FormData(event.currentTarget);
    const payload = Object.fromEntries(formData.entries());
    const parsed = contactSchema.safeParse(payload);

    if (!parsed.success) {
      setError("Укажите корректный email и текст письма.");
      setIsSubmitting(false);
      return;
    }

    try {
      const response = await fetch("/api/public/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data)
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.error ?? "Не удалось отправить письмо.");
      }

      setSuccess(true);
      event.currentTarget.reset();
      setMessageLength(0);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Неизвестная ошибка");
      setSuccess(false);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="space-y-8">
      <div className="space-y-2 text-center">
        <p className="text-sm uppercase tracking-[0.3em] text-primary">Связь</p>
        <h1 className="text-4xl font-bold text-slate-900">Напишите автору</h1>
        <p className="text-muted-foreground">
          Делитесь отзывом, просите о публикации или предлагайте тему для новой прозы — каждое письмо внимательно читаю.
        </p>
      </div>

      {error ? (
        <Alert variant="destructive">
          <AlertTitle>Ошибка</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}
      {success ? (
        <Alert>
          <AlertTitle>Письмо отправлено</AlertTitle>
          <AlertDescription>Спасибо! Я отвечу в течение ближайших суток.</AlertDescription>
        </Alert>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[2fr,1fr]">
        <form onSubmit={handleSubmit} className="space-y-5 rounded-3xl border border-white/80 bg-white/90 px-8 py-10 shadow-lg shadow-slate-200/70">
          <div className="space-y-2">
            <Label htmlFor="name">
              Имя <span className="text-muted-foreground text-xs">(опционально)</span>
            </Label>
            <Input id="name" name="name" placeholder="Как к вам обращаться?" className="h-12 rounded-2xl border-2 bg-slate-50/60" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">
              Email <span className="text-primary">*</span>
            </Label>
            <Input id="email" name="email" type="email" required placeholder="example@mail.com" className="h-12 rounded-2xl border-2 bg-slate-50/60" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="body">
              Сообщение <span className="text-primary">*</span>
            </Label>
            <Textarea
              id="body"
              name="body"
              required
              rows={6}
              maxLength={500}
              onChange={(event) => setMessageLength(event.currentTarget.value.length)}
              placeholder="Опишите ваш вопрос или предложение..."
              className="rounded-2xl border-2 bg-slate-50/60"
            />
            <p className="text-right text-xs text-muted-foreground">{messageLength} / 500 символов</p>
          </div>
          <Button type="submit" disabled={isSubmitting} className="w-full rounded-2xl py-6 text-base font-semibold shadow-lg shadow-primary/40">
            {isSubmitting ? "Отправляю..." : "Отправить письмо →"}
          </Button>
        </form>

        <div className="space-y-4">
          <div className="rounded-3xl border border-white/80 bg-white/90 p-6 shadow-sm">
            <div className="flex items-center gap-3 text-sm font-semibold text-slate-900">
              <span className="rounded-2xl bg-primary/10 p-3 text-primary">
                <Mail className="h-4 w-4" />
              </span>
              Почта
            </div>
            <p className="mt-3 text-lg font-semibold text-slate-900">author@portal.com</p>
            <p className="text-sm text-muted-foreground">Пишите в любое время — отвечаю, как только перечитаю новый текст.</p>
          </div>
          <div className="rounded-3xl border border-white/80 bg-white/90 p-6 shadow-sm">
            <div className="flex items-center gap-3 text-sm font-semibold text-slate-900">
              <span className="rounded-2xl bg-primary/10 p-3 text-primary">
                <Clock3 className="h-4 w-4" />
              </span>
              Ответ
            </div>
            <p className="mt-3 text-lg font-semibold text-slate-900">в течение 24 часов</p>
            <p className="text-sm text-muted-foreground">Если вопрос срочный, пометьте это в сообщении.</p>
          </div>
        </div>
      </div>
      <div className="space-y-4 rounded-3xl border border-white/80 bg-white/90 p-6 shadow-sm shadow-slate-200/70">
        <h2 className="text-lg font-semibold text-slate-900">Частые вопросы</h2>
        <div className="space-y-3 text-sm text-muted-foreground">
          {faqs.map((faq) => (
            <div key={faq.question} className="rounded-2xl border border-slate-100/80 bg-slate-50/80 px-4 py-3">
              <p className="font-semibold text-slate-900">{faq.question}</p>
              <p>{faq.answer}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
