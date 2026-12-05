import { prisma } from "@/lib/prisma";
import { formatWhen } from "@/lib/format";

export default async function AuditPage() {
  const rows = await prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 80,
    include: { user: true },
  });
  return (
    <section className="wrap stack">
      <div>
        <p className="kicker">Audit</p>
        <h1>What the desk recorded.</h1>
      </div>
      <div className="card table-wrap">
        <table>
          <thead>
            <tr><th>When</th><th>Who</th><th>Action</th><th>Entity</th><th>Meta</th></tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>{formatWhen(row.createdAt)}</td>
                <td>{row.user?.name || "System"}</td>
                <td>{row.action}</td>
                <td>{row.entityType} {row.entityId}</td>
                <td>{row.meta}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
