import { PostForm } from "@/components/PostForm";

export const metadata = {
  title: "Новый текст"
};

export default function CreatePostPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Создать текст</h1>
        <p className="text-muted-foreground">Напишите новый рассказ или заметку в Markdown.</p>
      </div>
      <PostForm action="/api/admin/posts" method="POST" redirectTo="/admin/posts" storageKey="post-create" />
    </div>
  );
}
