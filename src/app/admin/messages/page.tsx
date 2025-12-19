import { prisma } from "@/server/db";
import { MessagesList } from "./MessagesList";

export const metadata = {
  title: "Письма читателей"
};

export default async function AdminMessagesPage() {
  const messages = await prisma.contactMessage.findMany({
    orderBy: { createdAt: "desc" }
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Письма читателей</h1>
        <p className="text-muted-foreground">Просматривайте отзывы, вопросы и отмечайте обработанные сообщения.</p>
      </div>
      <MessagesList
        initialMessages={messages.map((message) => ({
          ...message,
          createdAt: message.createdAt.toISOString()
        }))}
      />
    </div>
  );
}
