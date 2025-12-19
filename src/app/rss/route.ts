import { prisma } from "@/server/db";

export async function GET() {
  const baseUrl = process.env.NEXTAUTH_URL ?? "http://localhost:3000";
  const posts = await prisma.post.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { publishedAt: "desc" },
    take: 20
  });

  const items = posts
    .map((post) => {
      const pubDate = post.publishedAt ? new Date(post.publishedAt).toUTCString() : new Date(post.updatedAt).toUTCString();
      return `
      <item>
        <title><![CDATA[${post.title}]]></title>
        <link>${baseUrl}/posts/${post.slug}</link>
        <guid>${baseUrl}/posts/${post.slug}</guid>
        <pubDate>${pubDate}</pubDate>
        <description><![CDATA[${post.excerpt}]]></description>
      </item>`;
    })
    .join("");

  const rss = `<?xml version="1.0" encoding="UTF-8"?>
  <rss version="2.0">
    <channel>
      <title>Лаборатория Прозы — RSS</title>
      <link>${baseUrl}</link>
      <description>Последние публикации</description>
      ${items}
    </channel>
  </rss>`;

  return new Response(rss, {
    status: 200,
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "s-maxage=600"
    }
  });
}
