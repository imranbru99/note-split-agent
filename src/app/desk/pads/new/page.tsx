import { Flash } from "@/components/flash";
import { createPad } from "@/server/pad-actions";

export default async function NewPadPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const query = await searchParams;
  return (
    <section className="wrap narrow">
      <p className="kicker">New pad</p>
      <h1>Name the place.</h1>
      <form className="card form-card" action={createPad} style={{ marginTop: "1rem" }}>
        <Flash notice={query.notice} error={query.error} />
        <label>Name<input name="name" required minLength={2} maxLength={80} /></label>
        <label>Detail<textarea name="detail" maxLength={240} /></label>
        <button className="btn" type="submit">Save the pad</button>
      </form>
    </section>
  );
}
