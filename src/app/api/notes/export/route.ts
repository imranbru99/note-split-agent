import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { canManage } from "@/lib/access";
import { toCsv } from "@/lib/csv";
import { writeAudit } from "@/lib/audit";
import { SPLIT_COUNT } from "@/lib/split";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return new NextResponse("Sign in required.", { status: 401 });
  const all = canManage(user.role);
  const notes = await prisma.note.findMany({
    where: all ? {} : { ownerId: user.id },
    include: {
      owner: true,
      pad: true,
      filings: { orderBy: { createdAt: "desc" }, take: 1 },
    },
    orderBy: { title: "asc" },
  });
  const rows = notes.map((note) => [
    note.title,
    note.owner.name,
    note.pad?.name || "",
    note.splitEnabled,
    note.closed,
    SPLIT_COUNT(note.body),
    note.filings[0]?.blockCount ?? "",
    note.filings[0]?.line || "",
    note.body,
  ]);
  const csv = toCsv(
    ["title", "owner", "pad", "splitEnabled", "closed", "blockCount", "filedCount", "filedLine", "body"],
    rows,
  );
  await writeAudit({
    userId: user.id,
    action: "notes.export",
    entityType: "Note",
    meta: { rows: rows.length, scope: all ? "all" : "own" },
  });
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": "attachment; filename=\"notes.csv\"",
    },
  });
}
