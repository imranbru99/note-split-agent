import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Flash } from "@/components/flash";
import { deletePost, savePost } from "@/server/content-actions";

export default async function EditPostPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const post = await prisma.blogPost.findUnique({ where: { id } });
  if (!post) notFound();
  return (
    <section className="wrap narrow stack">
      <div>
        <p className="kicker">Edit piece</p>
        <h1>{post.title}</h1>
      </div>
      <form className="card form-card" action={savePost}>
        <Flash notice={query.notice} error={query.error} />
        <input type="hidden" name="id" value={post.id} />
        <label>Title<input name="title" required defaultValue={post.title} /></label>
        <label>Slug<input name="slug" required defaultValue={post.slug} /></label>
        <label>Excerpt<textarea name="excerpt" required defaultValue={post.excerpt} /></label>
        <label>Body<textarea name="body" required defaultValue={post.body} style={{ minHeight: "16rem" }} /></label>
        <label className="check">
          <input type="checkbox" name="published" defaultChecked={post.published} />
          <span>Published</span>
        </label>
        <button className="btn" type="submit">Save piece</button>
      </form>
      <form action={deletePost}>
        <input type="hidden" name="id" value={post.id} />
        <button className="btn btn-danger" type="submit">Delete piece</button>
      </form>
    </section>
  );
}
