import { prisma } from "./prisma";
import { filedLine, SPLIT_COUNT } from "./split";

export type JobPayload = {
  note?: string;
};

export async function runJobHandler(type: string, payload: JobPayload) {
  if (type === "FILE_BLOCK_COUNTS") return fileBlockCounts(payload);
  throw new Error(`Unknown job type ${type}.`);
}

async function fileBlockCounts(payload: JobPayload) {
  const notes = await prisma.note.findMany({
    where: { splitEnabled: true, closed: false },
    orderBy: { title: "asc" },
  });

  let filed = 0;
  for (const note of notes) {
    const blockCount = SPLIT_COUNT(note.body);
    if (blockCount < 1) continue;
    await prisma.filing.create({
      data: {
        noteId: note.id,
        blockCount,
        line: filedLine(blockCount),
        source: "job",
      },
    });
    filed += 1;
  }

  const note = payload.note ? ` ${payload.note}` : "";
  return {
    message: `Filed ${filed} open note${filed === 1 ? "" : "s"}.${note}`,
  };
}
