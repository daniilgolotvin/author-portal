import { notFound } from "next/navigation";
import { prisma } from "@/server/db";
import { PostForm } from "@/components/PostForm";
import { DeletePostButton } from "@/components/DeletePostButton";

interface EditPostPageProps {
  params: { id: string };
}

export const metadata = {
  title: "Редактировать текст"
};

export default async function EditPostPage({ params }: EditPostPageProps) {
  const post = await prisma.post.findUnique({
    where: { id: params.id }
  });

  if (!post) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold">Редактирование</h1>
          <p className="text-muted-foreground">Обновите текст, анонс и статус публикации.</p>
        </div>
        <DeletePostButton postId={post.id} />
      </div>
      <PostForm
        action={`/api/admin/posts/${post.id}`}
        method="PATCH"
        redirectTo="/admin/posts"
        storageKey={`post-${post.id}`}
        initialData={{
          title: post.title,
          slug: post.slug,
          excerpt: post.excerpt,
          coverUrl: post.coverUrl ?? "",
          contentMarkdown: post.contentMarkdown,
          status: post.status,
          priority: post.priority,
          collection: post.collection ?? "",
          meaning: post.meaning ?? "",
          tags: post.tags ?? ""
        }}
      />
    </div>
  );
}
