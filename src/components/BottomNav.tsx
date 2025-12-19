"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, BookOpen, User, MessageCircle, HeartHandshake } from "lucide-react";
import { cn } from "@/lib/utils";

const tabs = [
  { href: "/", label: "Главная", icon: Home },
  { href: "/posts", label: "Тексты", icon: BookOpen },
  { href: "/about", label: "Автор", icon: User },
  { href: "/contact", label: "Связь", icon: MessageCircle },
  { href: "/support", label: "Поддержка", icon: HeartHandshake }
] as const;

export function BottomNav() {
  const pathname = usePathname();
  const [hidden, setHidden] = React.useState(false);
  const lastScrollRef = React.useRef(0);
  const frameRef = React.useRef<number>();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  React.useEffect(() => {
    if (!mounted) {
      return;
    }
    const handleScroll = () => {
      if (frameRef.current) return;
      frameRef.current = window.requestAnimationFrame(() => {
        const current = window.scrollY;
        if (current > lastScrollRef.current && current > 80) {
          setHidden(true);
        } else {
          setHidden(false);
        }
        lastScrollRef.current = current;
        frameRef.current = undefined;
      });
    };
    window.addEventListener("scroll", handleScroll, { passive: true } as AddEventListenerOptions);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [mounted]);

  React.useEffect(() => {
    lastScrollRef.current = typeof window !== "undefined" ? window.scrollY : 0;
    setHidden(false);
  }, [pathname]);

  if (!mounted) {
    return null;
  }

  return (
    <nav
      className={cn(
        "fixed inset-x-0 bottom-3 z-40 mx-auto flex w-[95%] max-w-md items-center justify-around rounded-full border border-[hsl(var(--border))] bg-[hsl(var(--card))]/95 px-3 py-2 text-[11px] font-semibold text-muted-foreground shadow-2xl shadow-slate-900/10 backdrop-blur-md transition-all duration-500 ease-[cubic-bezier(0.4,0.0,0.2,1)] will-change-transform lg:hidden",
        hidden ? "translate-y-24 opacity-0" : "translate-y-0 opacity-100"
      )}
      aria-label="Быстрая навигация"
    >
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = pathname === tab.href;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "flex flex-col items-center gap-1 rounded-full px-3 py-1 transition",
              isActive ? "text-primary" : "text-muted-foreground hover:text-slate-900"
            )}
          >
            <Icon className={cn("h-5 w-5 transition-transform", isActive ? "scale-110" : "")} />
            <span className={cn("text-[10px] uppercase tracking-wide transition-opacity", isActive ? "opacity-100" : "opacity-60")}>
              {tab.label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
