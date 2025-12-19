"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import type { Session } from "next-auth";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Menu, X } from "lucide-react";

const navItems = [
  { href: "/", label: "Главная" },
  { href: "/posts", label: "Публикации" },
  { href: "/about", label: "Об авторе" },
  { href: "/contact", label: "Контакты" },
  { href: "/support", label: "Поддержать" }
];

interface HeaderClientProps {
  session: Session | null;
  canManage: boolean;
}

export function HeaderClient({ session, canManage }: HeaderClientProps) {
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);

  React.useEffect(() => {
    setIsMenuOpen(false);
  }, [pathname]);

  return (
    <div className="relative flex items-center gap-6">
      <nav className="hidden items-center gap-1 rounded-full border border-transparent bg-muted/40 px-1 py-1 text-sm font-medium text-muted-foreground shadow-inner shadow-white/80 sm:flex">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "rounded-full px-4 py-1.5 transition-colors",
                isActive ? "bg-white text-foreground shadow-sm shadow-primary/10" : "hover:text-foreground"
              )}
            >
              {item.label}
            </Link>
          );
        })}
        {canManage ? (
          <Link
            href="/admin"
            className={cn(
              "rounded-full px-4 py-1.5 transition-colors",
              pathname?.startsWith("/admin") ? "bg-white text-foreground shadow-sm shadow-primary/10" : "hover:text-foreground"
            )}
          >
            Редакция
          </Link>
        ) : null}
      </nav>
      {session ? (
        <Button
          size="sm"
          onClick={() => signOut({ callbackUrl: "/" })}
          className="hidden rounded-full px-5 text-sm font-semibold sm:inline-flex"
        >
          Выйти
        </Button>
      ) : (
        <Button asChild size="sm" className="hidden rounded-full px-5 text-sm font-semibold sm:inline-flex">
          <Link href="/login">Войти</Link>
        </Button>
      )}
      <Button
        variant="outline"
        size="icon"
        className="h-10 w-10 rounded-full text-muted-foreground sm:hidden"
        onClick={() => setIsMenuOpen((prev) => !prev)}
        aria-expanded={isMenuOpen}
        aria-controls="mobile-menu"
        aria-label={isMenuOpen ? "Закрыть меню" : "Открыть меню"}
      >
        {isMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
      </Button>
      {isMenuOpen ? (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-black/40 backdrop-blur-sm sm:hidden"
          role="dialog"
          aria-modal="true"
          id="mobile-menu"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setIsMenuOpen(false);
            }
          }}
        >
          <div className="mt-auto rounded-t-3xl border-t border-white/70 bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-primary">Навигация</p>
              <button type="button" onClick={() => setIsMenuOpen(false)} className="rounded-full bg-muted px-4 py-1 text-xs font-semibold text-muted-foreground">
                Закрыть
              </button>
            </div>
            <div className="grid gap-2 text-base font-semibold text-slate-900">
              {navItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link key={item.href} href={item.href} className={cn("rounded-2xl px-4 py-3 transition", isActive ? "bg-slate-100" : "hover:bg-muted")} onClick={() => setIsMenuOpen(false)}>
                    {item.label}
                  </Link>
                );
              })}
              {canManage ? (
                <Link href="/admin" className={cn("rounded-2xl px-4 py-3 transition", pathname?.startsWith("/admin") ? "bg-slate-100" : "hover:bg-muted")} onClick={() => setIsMenuOpen(false)}>
                  Редакция
                </Link>
              ) : null}
              {session ? (
                <button
                  type="button"
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className="rounded-2xl bg-primary px-4 py-3 text-white shadow-lg shadow-primary/30"
                >
                  Выйти
                </button>
              ) : (
                <Link href="/login" onClick={() => setIsMenuOpen(false)} className="rounded-2xl bg-primary px-4 py-3 text-center text-white shadow-lg shadow-primary/30">
                  Войти
                </Link>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
