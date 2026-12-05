import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireStaff } from "@/lib/session";

export default async function AdminHomePage() {
  const user = await requireStaff();
  const [users, notes, openNotes, filings, messages, jobs, audits] = await Promise.all([
    prisma.user.groupBy({ by: ["role"], _count: true }),
    prisma.note.count(),
    prisma.note.count({ where: { splitEnabled: true, closed: false } }),
    prisma.filing.count(),
    prisma.contactMessage.count({ where: { status: "open" } }),
    prisma.job.count({ where: { status: "pending" } }),
    prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 6, include: { user: true } }),
  ]);
  const byRole = Object.fromEntries(users.map((row) => [row.role, row._count]));
  return (
    <section className="wrap stack">
      <div>
        <p className="kicker">Overview</p>
        <h1>{user.role === "ADMIN" ? "Editor desk" : "Reading room"}</h1>
        <p className="lede">
          {user.role === "STAFF"
            ? "You can file open notes and answer messages. You cannot edit roles or delete users."
            : "You can change roles, remove empty accounts, and run the filing job."}
        </p>
      </div>
      <div className="stat-row">
        <article className="card stat"><span className="muted">Keepers</span><strong>{byRole.USER || 0}</strong></article>
        <article className="card stat"><span className="muted">Staff</span><strong>{byRole.STAFF || 0}</strong></article>
        <article className="card stat"><span className="muted">Admins</span><strong>{byRole.ADMIN || 0}</strong></article>
        <article className="card stat"><span className="muted">Notes</span><strong>{notes}</strong></article>
      </div>
      <div className="grid-3">
        <article className="card"><h2>Open splits</h2><p>{openNotes} notes can be filed by the job.</p><Link href="/admin/jobs">Open jobs</Link></article>
        <article className="card"><h2>Filings</h2><p>{filings} stored counts.</p><Link href="/admin/filings">Review filings</Link></article>
        <article className="card"><h2>Messages</h2><p>{messages} still open. {jobs} jobs waiting.</p><Link href="/admin/contacts">Read messages</Link></article>
      </div>
      <div className="card">
        <h2>Recent audit</h2>
        <ul>
          {audits.map((row) => (
            <li key={row.id}>{row.action} · {row.entityType} · {row.user?.name || "System"}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
