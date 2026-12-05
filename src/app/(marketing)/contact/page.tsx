import type { Metadata } from "next";
import { Flash } from "@/components/flash";
import { readSettings } from "@/lib/settings";
import { sendMessage } from "@/server/content-actions";

export const metadata: Metadata = {
  title: "Contact",
  description: "Write to the Note Split desk. Messages are stored for staff. Nothing is emailed.",
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const query = await searchParams;
  const settings = await readSettings();
  return (
    <section className="section wrap grid-2">
      <div>
        <p className="kicker">Contact</p>
        <h1>Write it down. It stays on the desk.</h1>
        <p className="lede">{settings.supportNote}</p>
        <div className="card" style={{ marginTop: "1rem" }}>
          <h2>Publisher</h2>
          <p>Imran Ahmed</p>
          <p>Email: <a href="mailto:me@imrandev.bd">me@imrandev.bd</a></p>
          <p>GitHub: <a href="https://github.com/imranbru99">https://github.com/imranbru99</a></p>
        </div>
      </div>
      <form className="card form-card" action={sendMessage}>
        <Flash notice={query.notice} error={query.error} />
        <h2>Message for staff</h2>
        <label>Name<input name="name" required minLength={2} maxLength={80} /></label>
        <label>Email<input name="email" type="email" required /></label>
        <label>Topic<input name="topic" required minLength={2} maxLength={60} placeholder="Reading room" /></label>
        <label>Message<textarea name="body" required minLength={12} maxLength={2000} /></label>
        <button className="btn" type="submit">Store the message</button>
      </form>
    </section>
  );
}
