"use client";

import * as React from "react";
import { Sun, MoonStar, Square } from "lucide-react";
import { cn } from "@/lib/utils";

interface ReadingShellProps {
  contentHtml: string;
}

const themes = {
  light: "bg-white text-slate-900",
  sepia: "bg-[#fdf6e3] text-[#5b4636]",
  dark: "bg-[#0f172a] text-slate-100"
} as const;

export function ReadingShell({ contentHtml }: ReadingShellProps) {
  const [fontScale, setFontScale] = React.useState(1);
  const [width, setWidth] = React.useState<"narrow" | "normal" | "wide">("normal");
  const [theme, setTheme] = React.useState<keyof typeof themes>("light");

  const fontDisplay = Math.round(fontScale * 100);

  return (
    <div className="space-y-4 rounded-3xl border border-[hsl(var(--border))] bg-[hsl(var(--card))]/80 p-4 shadow-inner shadow-slate-900/5">
      <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
        <div className="flex items-center gap-2 rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] px-3 py-2 shadow-sm">
          <span className="text-xs uppercase tracking-widest text-muted-foreground/80">Размер</span>
          <input
            type="range"
            min={0.9}
            max={1.25}
            step={0.05}
            value={fontScale}
            onChange={(event) => setFontScale(Number(event.currentTarget.value))}
            className="accent-primary"
          />
          <span className="font-semibold text-[hsl(var(--foreground))]">{fontDisplay}%</span>
        </div>
        <div className="flex flex-wrap gap-2 rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] px-3 py-2 shadow-sm">
          <span className="text-xs uppercase tracking-widest text-muted-foreground/80">Ширина</span>
          {[
            { value: "narrow", label: "60ч" },
            { value: "normal", label: "70ч" },
            { value: "wide", label: "80ч" }
          ].map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setWidth(option.value as typeof width)}
              className={cn(
                "rounded-full px-3 py-1 text-xs font-semibold transition",
                width === option.value
                  ? "bg-primary text-white"
                  : "bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--muted))]/80"
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2 rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] px-3 py-2 shadow-sm">
          <span className="text-xs uppercase tracking-widest text-muted-foreground/80">Тема</span>
          <button
            type="button"
            onClick={() => setTheme("light")}
            className={cn(
              "rounded-full p-2 transition",
              theme === "light" ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground"
            )}
            aria-label="Светлая тема"
          >
            <Sun className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setTheme("sepia")}
            className={cn(
              "rounded-full p-2 transition",
              theme === "sepia" ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground"
            )}
            aria-label="Сепия"
          >
            <Square className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setTheme("dark")}
            className={cn(
              "rounded-full p-2 transition",
              theme === "dark" ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground"
            )}
            aria-label="Тёмная тема"
          >
            <MoonStar className="h-4 w-4" />
          </button>
        </div>
      </div>
      <div
        className={cn(
          "mx-auto rounded-3xl border border-[hsl(var(--border))]/70 px-6 py-8 shadow-lg shadow-slate-900/10 md:px-10",
          themes[theme]
        )}
        style={{
          fontSize: `${fontScale}rem`,
          maxWidth: width === "narrow" ? "60ch" : width === "normal" ? "70ch" : "80ch"
        }}
      >
        <div className="prose max-w-none text-current prose-headings:text-current prose-blockquote:border-primary/50 prose-blockquote:text-inherit prose-strong:text-current prose-code:text-inherit">
          <div dangerouslySetInnerHTML={{ __html: contentHtml }} />
        </div>
      </div>
    </div>
  );
}
