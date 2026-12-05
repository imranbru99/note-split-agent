import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatWhen } from "@/lib/format";

export const metadata: Metadata = {
  title: "Journal",
  description: "Notes on blank-line splits, one-line counts, the splitEnabled flag, and pads.",
};

export default async function BlogPage() {
  const posts = await prisma.blogPost.findMany({
    where: { published: true },
    orderBy: { publishedAt: "desc" },
    include: { author: true },
  });
  return (
    <section className="section wrap">
      <p className="kicker">Journal</p>
      <h1>How the count is filed.</h1>
      <p className="lede">Five pieces from the desk. Each one is about the paste, the blank line, or the flag. None of them is a generated summary.</p>
      <div className="stack" style={{ marginTop: "1.2rem" }}>
        {posts.map((post) => (
          <article key={post.id} className="card">
            <h2><Link href={`/blog/${post.slug}`}>{post.title}</Link></h2>
            <p className="muted" style={{ margin: "0.35rem 0" }}>
              {post.author?.name || "Note Split"}
              {post.publishedAt ? ` · ${formatWhen(post.publishedAt)}` : ""}
            </p>
            <p>{post.excerpt}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
