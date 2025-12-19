const shortcuts = [
  { syntax: "**жирный**", description: "выделение важного" },
  { syntax: "_курсив_", description: "интонация/мысли" },
  { syntax: "> цитата", description: "примечание или письмо" },
  { syntax: "- список", description: "маркированный список" },
  { syntax: "1. шаг", description: "нумерованный список" },
  { syntax: "`код`", description: "инлайн акцент" },
  { syntax: "---", description: "разделитель" },
  { syntax: "[текст](ссылка)", description: "гиперссылка" }
];

export function MarkdownCheatsheet() {
  return (
    <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-3 text-xs text-muted-foreground">
      <p className="mb-2 font-semibold text-slate-600">Markdown-подсказки</p>
      <div className="grid gap-1 sm:grid-cols-2">
        {shortcuts.map((item) => (
          <div key={item.syntax} className="flex items-center gap-2">
            <span className="rounded-lg bg-white px-2 py-1 font-mono text-[11px] text-slate-700 shadow-sm">{item.syntax}</span>
            <span>{item.description}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
