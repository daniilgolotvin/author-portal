"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, FileText, PenSquare, Mail } from "lucide-react";
import { cn } from "@/lib/utils";

const iconMap = {
  dashboard: LayoutDashboard,
  posts: FileText,
  create: PenSquare,
  mail: Mail
} as const;

type IconKey = keyof typeof iconMap;

interface NavItem {
  href: string;
  label: string;
  icon: IconKey;
}

interface AdminSidebarProps {
  navItems: NavItem[];
  email: string;
}

export function AdminSidebar({ navItems, email }: AdminSidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="w-full rounded-3xl border border-white/80 bg-white/90 p-6 shadow-sm shadow-slate-200/70 lg:max-w-xs">
      <div className="space-y-1">
        <p className="text-xs uppercase tracking-[0.3em] text-primary">Редакция</p>
        <p className="text-sm text-muted-foreground">{email}</p>
      </div>
      <nav className="mt-6 space-y-2">
        {navItems.map((item) => {
          const Icon = iconMap[item.icon];
          const isActive = pathname === item.href || pathname?.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition",
                isActive ? "bg-primary text-white shadow shadow-primary/40" : "text-muted-foreground hover:bg-slate-100"
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
