"use client";
"use client";

import * as React from "react";
import { Mail, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface Message {
  id: string;
  email: string;
  name?: string | null;
  body: string;
  createdAt: string;
  handled: boolean;
}

interface MessagesListProps {
  initialMessages: Message[];
}

export function MessagesList({ initialMessages }: MessagesListProps) {
  const [messages, setMessages] = React.useState(initialMessages);
  const [error, setError] = React.useState<string | null>(null);

  async function markHandled(id: string) {
    setError(null);
    try {
      const response = await fetch(`/api/admin/messages/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ handled: true })
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.error ?? "Не удалось обновить сообщение.");
      }

      setMessages((msgs) => msgs.map((msg) => (msg.id === id ? { ...msg, handled: true } : msg)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Неизвестная ошибка");
    }
  }

  return (
    <div className="space-y-4">
      {error ? (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}

      <div className="space-y-4">
        {messages.length === 0 ? (
          <p className="text-muted-foreground">Пока нет сообщений.</p>
        ) : (
          messages.map((message) => (
            <div key={message.id} className="rounded-3xl border border-white/80 bg-white/90 p-6 shadow-sm shadow-slate-200/70">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex items-center gap-3">
                    <span className="rounded-2xl bg-primary/10 p-2 text-primary">
                      <Mail className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="font-semibold text-slate-900">{message.email}</p>
                      <p className="text-xs text-muted-foreground">{new Date(message.createdAt).toLocaleString()}</p>
                    </div>
                  </div>
                  <p className="mt-3 text-sm text-muted-foreground">
                    {message.name ? `${message.name} · ` : null}
                    {message.body.slice(0, 220)}
                    {message.body.length > 220 ? "…" : ""}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  {message.handled ? (
                    <Badge variant="secondary" className="rounded-full px-3 py-1 text-xs">
                      <CheckCircle2 className="mr-1 h-3 w-3" /> Обработано
                    </Badge>
                  ) : (
                    <Badge className="rounded-full px-3 py-1 text-xs">Новое</Badge>
                  )}
                  <Button variant="outline" size="sm" className="rounded-full" disabled={message.handled} onClick={() => markHandled(message.id)}>
                    Готово
                  </Button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
