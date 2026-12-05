import Link from "next/link";
import { prisma } from "@/lib/prisma";

export default async function AdminPadsPage() {
  const pads = await prisma.pad.findMany({
    include: { owner: true, _count: { select: { notes: true } } },
    orderBy: { name: "asc" },
  });
  return (
    <section className="wrap stack">
      <div>
        <p className="kicker">Pads</p>
        <h1>Every place on the desk.</h1>
      </div>
      <div className="card table-wrap">
        <table>
          <thead>
            <tr><th>Pad</th><th>Owner</th><th>Notes</th><th>Detail</th></tr>
          </thead>
          <tbody>
            {pads.map((pad) => (
              <tr key={pad.id}>
                <td><Link href={`/desk/pads/${pad.id}`}>{pad.name}</Link></td>
                <td>{pad.owner.name}</td>
                <td>{pad._count.notes}</td>
                <td>{pad.detail}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
