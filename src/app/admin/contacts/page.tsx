import { prisma } from "@/lib/prisma";
import { formatWhen } from "@/lib/format";
import { Flash } from "@/components/flash";
import { deleteMessage, updateMessage } from "@/server/content-actions";

export default async function ContactsPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const query = await searchParams;
  const messages = await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <section className="wrap stack">
      <div>
        <p className="kicker">Messages</p>
        <h1>Stored on the desk. Not emailed.</h1>
      </div>
      <Flash notice={query.notice} error={query.error} />
      {messages.map((message) => (
        <article key={message.id} className="card stack">
          <h2>{message.topic}</h2>
          <p>{message.name} · {message.email} · {formatWhen(message.createdAt)}</p>
          <p>{message.body}</p>
          <form className="actions" action={updateMessage}>
            <input type="hidden" name="id" value={message.id} />
            <label>
              Status
              <select name="status" defaultValue={message.status}>
                <option value="open">Open</option>
                <option value="read">Read</option>
                <option value="archived">Archived</option>
              </select>
            </label>
            <button className="btn" type="submit">Update</button>
          </form>
          <form action={deleteMessage}>
            <input type="hidden" name="id" value={message.id} />
            <button className="btn btn-danger btn-small" type="submit">Delete message</button>
          </form>
        </article>
      ))}
    </section>
  );
}
