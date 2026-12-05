import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Prose } from "@/components/prose";
import { prisma } from "@/lib/prisma";
import { formatWhen } from "@/lib/format";

type Params = { slug: string };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({ where: { slug } });
  if (!post || !post.published) return { title: "Journal" };
  return { title: post.title, description: post.excerpt };
}

export default async function BlogPostPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({ where: { slug }, include: { author: true } });
  if (!post || !post.published) notFound();
  return (
    <article className="section narrow">
      <p className="kicker">Journal</p>
      <h1>{post.title}</h1>
      <p className="muted" style={{ margin: "0.6rem 0 1rem" }}>
        {post.author?.name || "Note Split"}
        {post.publishedAt ? ` · ${formatWhen(post.publishedAt)}` : ""}
      </p>
      <Prose text={post.body} />
      <p style={{ marginTop: "1.2rem" }}><Link href="/blog">All journal pieces</Link></p>
    </article>
  );
}
