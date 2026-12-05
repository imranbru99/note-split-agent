import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { ownedWhere } from "@/lib/access";
import { Flash } from "@/components/flash";

export default async function PadsPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const query = await searchParams;
  const user = await requireUser();
  const pads = await prisma.pad.findMany({
    where: ownedWhere(user),
    include: { owner: true, _count: { select: { notes: true } } },
    orderBy: { name: "asc" },
  });
  return (
    <section className="wrap stack">
      <div className="page-head">
        <div>
          <p className="kicker">Pads</p>
          <h1>Places the notes sit.</h1>
        </div>
        <Link className="btn" href="/desk/pads/new">New pad</Link>
      </div>
      <Flash notice={query.notice} error={query.error} />
      <div className="grid-3">
        {pads.length === 0 ? <p className="card">No pads yet. A pad is a place, not a summary.</p> : null}
        {pads.map((pad) => (
          <Link key={pad.id} className="card" href={`/desk/pads/${pad.id}`}>
            <h2>{pad.name}</h2>
            <p className="muted">{pad.owner.name} · {pad._count.notes} notes</p>
            <p style={{ marginTop: "0.4rem" }}>{pad.detail || "No detail yet."}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
