import { Flash } from "@/components/flash";
import { savePost } from "@/server/content-actions";

export default async function NewPostPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const query = await searchParams;
  return (
    <section className="wrap narrow">
      <p className="kicker">New piece</p>
      <h1>Write for the journal.</h1>
      <form className="card form-card" action={savePost} style={{ marginTop: "1rem" }}>
        <Flash notice={query.notice} error={query.error} />
        <label>Title<input name="title" required minLength={4} maxLength={140} /></label>
        <label>Slug<input name="slug" placeholder="Leave blank to build it from the title" /></label>
        <label>Excerpt<textarea name="excerpt" required minLength={12} maxLength={240} /></label>
        <label>Body<textarea name="body" required minLength={40} maxLength={12000} style={{ minHeight: "16rem" }} /></label>
        <label className="check">
          <input type="checkbox" name="published" />
          <span>Published</span>
        </label>
        <button className="btn" type="submit">Save piece</button>
      </form>
    </section>
  );
}
