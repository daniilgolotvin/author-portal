import { HeartHandshake, Mail, ArrowRight } from "lucide-react";
import Link from "next/link";
import type { Metadata } from "next";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Поддержать проект"
};

const supportOptions = [
  {
    label: "Boosty",
    description: "Подходит для регулярной подписки и эксклюзивных черновиков.",
    href: "https://boosty.to/"
  },
  {
    label: "ЮMoney",
    description: "Разовое благодарственное письмо с приёмом в рублях.",
    href: "https://yoomoney.ru/to/author-portal"
  },
  {
    label: "DonationAlerts",
    description: "Сообщение из чата + возможность оставить ссылку на свой проект.",
    href: "https://www.donationalerts.com"
  }
];

const supporters = [
  { name: "Ирина", message: "Спасибо за теплые тексты!", tier: "подписка" },
  { name: "Алексей", message: "Поддерживаю с 2022 года. Жду книгу!", tier: "донат" },
  { name: "Марина", message: "Пусть голос авторов звучит громче.", tier: "подписка" }
];

export default function SupportPage() {
  return (
    <section className="space-y-8">
      <div className="glass-card flex flex-col gap-6 px-8 py-10">
        <div className="flex items-center gap-3 text-primary">
          <HeartHandshake className="h-6 w-6" />
          <p className="text-sm font-semibold uppercase tracking-[0.3em]">Поддержка</p>
        </div>
        <h1 className="text-4xl font-bold text-slate-900">Поддержите «Лабораторию Прозы»</h1>
        <p className="text-lg text-muted-foreground">
          Каждое письмо, донат и подписка помогают выпускать новые рассказы, верстать подборки и готовить печатную версию.
          Выберите удобный способ поддержки или напишите мне напрямую.
        </p>
        <div className="flex flex-wrap gap-4">
          <Button asChild className="rounded-full px-6">
            <Link href="/contact">
              Написать автору
              <Mail className="ml-2 h-4 w-4" />
            </Link>
          </Button>
          <Button asChild variant="outline" className="rounded-full px-6">
            <Link href="/posts">
              Читать тексты
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {supportOptions.map((option) => (
          <div key={option.label} className="rounded-3xl border border-white/80 bg-white/90 p-6 shadow-sm shadow-slate-200/70">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">{option.label}</p>
            <p className="mt-4 text-sm text-muted-foreground">{option.description}</p>
            <Button asChild variant="secondary" className="mt-6 w-full rounded-2xl">
              <a href={option.href} target="_blank" rel="noreferrer">
                Перейти
              </a>
            </Button>
          </div>
        ))}
      </div>

      <div className="rounded-3xl border border-white/80 bg-white/95 p-6 shadow-sm shadow-slate-200/70">
        <h2 className="text-xl font-semibold text-slate-900">Стена благодарности</h2>
        <p className="text-sm text-muted-foreground">Несколько слов от тех, кто уже помогает проекту.</p>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {supporters.map((supporter) => (
            <div key={supporter.name} className="rounded-2xl bg-slate-50 p-4 shadow-inner">
              <p className="text-sm font-semibold text-slate-900">{supporter.name}</p>
              <p className="text-xs uppercase tracking-[0.3em] text-primary">{supporter.tier}</p>
              <p className="mt-2 text-sm text-muted-foreground">{supporter.message}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
