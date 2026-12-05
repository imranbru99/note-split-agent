import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Flash } from "@/components/flash";

export default async function AdminBlogPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const query = await searchParams;
  const posts = await prisma.blogPost.findMany({ orderBy: { updatedAt: "desc" }, include: { author: true } });
  return (
    <section className="wrap stack">
      <div className="page-head">
        <div>
          <p className="kicker">Journal</p>
          <h1>Pieces on the public desk.</h1>
        </div>
        <Link className="btn" href="/admin/blog/new">New piece</Link>
      </div>
      <Flash notice={query.notice} error={query.error} />
      <div className="card table-wrap">
        <table>
          <thead>
            <tr><th>Title</th><th>Slug</th><th>Status</th><th>Author</th></tr>
          </thead>
          <tbody>
            {posts.map((post) => (
              <tr key={post.id}>
                <td><Link href={`/admin/blog/${post.id}`}>{post.title}</Link></td>
                <td>{post.slug}</td>
                <td>{post.published ? "Published" : "Draft"}</td>
                <td>{post.author?.name || ""}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
