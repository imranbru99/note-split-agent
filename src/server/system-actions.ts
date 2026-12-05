"use server";

import { requireStaff } from "@/lib/session";
import { enqueueJob, processPendingJobs } from "@/lib/jobs";
import { writeAudit } from "@/lib/audit";
import { go } from "@/lib/form";

export async function fileOpenNotes() {
  const user = await requireStaff();
  await enqueueJob("FILE_BLOCK_COUNTS", { note: "Queued from the admin button." }, user.id);
  const summary = await processPendingJobs();
  await writeAudit({
    userId: user.id,
    action: "job.run",
    entityType: "Job",
    meta: { processed: summary.processed },
  });
  const detail = summary.jobs.map((job) => `${job.status} ${job.type}: ${job.detail}`).join(" ");
  go("/admin/jobs", "notice", detail || "No pending jobs.");
}

export async function runQueuedJobs() {
  const user = await requireStaff();
  const summary = await processPendingJobs();
  await writeAudit({
    userId: user.id,
    action: "job.run",
    entityType: "Job",
    meta: { processed: summary.processed },
  });
  if (summary.processed === 0) go("/admin/jobs", "notice", "No pending jobs.");
  go("/admin/jobs", "notice", `Processed ${summary.processed} job(s).`);
}
