import { prisma } from "@/lib/prisma";
import { formatWhen } from "@/lib/format";
import { Flash } from "@/components/flash";
import { fileOpenNotes, runQueuedJobs } from "@/server/system-actions";

export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const query = await searchParams;
  const jobs = await prisma.job.findMany({ orderBy: { createdAt: "desc" }, take: 30 });
  return (
    <section className="wrap stack">
      <div className="page-head">
        <div>
          <p className="kicker">Jobs</p>
          <h1>File open notes.</h1>
          <p className="lede">FILE_BLOCK_COUNTS writes a filing for each open note with splitEnabled on and at least one block. The same worker runs from npm run jobs. There is no Redis.</p>
        </div>
        <div className="actions">
          <form action={fileOpenNotes}><button className="btn" type="submit">File open notes</button></form>
          <form action={runQueuedJobs}><button className="btn btn-secondary" type="submit">Run queued jobs</button></form>
        </div>
      </div>
      <Flash notice={query.notice} error={query.error} />
      <div className="card table-wrap">
        <table>
          <thead>
            <tr><th>Type</th><th>Status</th><th>Attempts</th><th>Result</th><th>Error</th><th>When</th></tr>
          </thead>
          <tbody>
            {jobs.map((job) => (
              <tr key={job.id}>
                <td>{job.type}</td>
                <td>{job.status}</td>
                <td>{job.attempts}</td>
                <td>{job.result}</td>
                <td>{job.lastError}</td>
                <td>{formatWhen(job.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
