"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { canTouch } from "@/lib/access";
import { writeAudit } from "@/lib/audit";
import { filedLine, SPLIT_COUNT } from "@/lib/split";
import { dbError, go, requireText, safeNext, text } from "@/lib/form";

async function editableNote(id: string) {
  const user = await requireUser();
  const note = await prisma.note.findUnique({ where: { id } });
  if (!note || !canTouch(user, note.ownerId)) return { user, note: null };
  return { user, note };
}

function back(formData: FormData, noteId: string) {
  return safeNext(text(formData.get("returnTo")), `/desk/notes/${noteId}`);
}

export async function createNote(formData: FormData) {
  const user = await requireUser();
  const title = requireText(text(formData.get("title")), "Title", 2, 120);
  const body = text(formData.get("body"));
  const margin = text(formData.get("margin"));
  const padId = text(formData.get("padId"));
  if (!title.ok) go("/desk/notes/new", "error", title.error);
  if (body.length < 1 || body.length > 8000) {
    go("/desk/notes/new", "error", "Paste a note between 1 and 8000 characters.");
  }
  if (margin.length > 240) go("/desk/notes/new", "error", "Margin note needs 240 characters or fewer.");
  let pad: { id: string } | null = null;
  if (padId) {
    pad = await prisma.pad.findFirst({ where: { id: padId, ownerId: user.id } });
    if (!pad) go("/desk/notes/new", "error", "Choose one of your pads.");
  }
  let noteId = "";
  try {
    const note = await prisma.note.create({
      data: {
        title: title.value,
        body,
        margin,
        splitEnabled: formData.get("splitEnabled") === "on",
        ownerId: user.id,
        padId: pad?.id,
      },
    });
    noteId = note.id;
    await writeAudit({
      userId: user.id,
      action: "note.create",
      entityType: "Note",
      entityId: note.id,
      meta: { blocks: SPLIT_COUNT(body) },
    });
  } catch (error) {
    go("/desk/notes/new", "error", dbError(error, "Could not save that note."));
  }
  redirect(`/desk/notes/${noteId}`);
}

export async function updateNote(formData: FormData) {
  const id = text(formData.get("id"));
  const { user, note } = await editableNote(id);
  const returnTo = back(formData, id);
  if (!note) go("/desk/notes", "error", "That note was not found.");
  const title = requireText(text(formData.get("title")), "Title", 2, 120);
  const body = text(formData.get("body"));
  const margin = text(formData.get("margin"));
  if (!title.ok) go(returnTo, "error", title.error);
  if (body.length < 1 || body.length > 8000) go(returnTo, "error", "Paste a note between 1 and 8000 characters.");
  if (margin.length > 240) go(returnTo, "error", "Margin note needs 240 characters or fewer.");
  const padId = text(formData.get("padId"));
  let nextPad: string | null = null;
  if (padId) {
    const pad = await prisma.pad.findFirst({ where: { id: padId, ownerId: note.ownerId } });
    if (!pad) go(returnTo, "error", "Choose a pad that belongs to the note owner.");
    nextPad = pad.id;
  }
  try {
    await prisma.note.update({
      where: { id: note.id },
      data: {
        title: title.value,
        body,
        margin,
        padId: nextPad,
        splitEnabled: formData.get("splitEnabled") === "on",
        closed: formData.get("closed") === "on",
      },
    });
    await writeAudit({ userId: user.id, action: "note.update", entityType: "Note", entityId: note.id });
  } catch (error) {
    go(returnTo, "error", dbError(error, "Could not update that note."));
  }
  go(returnTo, "notice", "Note updated.");
}

export async function deleteNote(formData: FormData) {
  const id = text(formData.get("id"));
  const { user, note } = await editableNote(id);
  if (!note) go("/desk/notes", "error", "That note was not found.");
  if (text(formData.get("confirm")) !== "yes") {
    go(`/desk/notes/${id}`, "error", "Confirm the delete before the note is removed.");
  }
  try {
    await prisma.note.delete({ where: { id: note.id } });
    await writeAudit({
      userId: user.id,
      action: "note.delete",
      entityType: "Note",
      entityId: id,
      meta: { title: note.title },
    });
  } catch (error) {
    go(`/desk/notes/${id}`, "error", dbError(error, "Could not delete that note."));
  }
  go("/desk/notes", "notice", "Note deleted.");
}

export async function fileNote(formData: FormData) {
  const id = text(formData.get("id"));
  const { user, note } = await editableNote(id);
  const returnTo = back(formData, id);
  if (!note) go("/desk/notes", "error", "That note was not found.");
  if (!note.splitEnabled) go(returnTo, "error", "Turn split on before filing a count.");
  const blockCount = SPLIT_COUNT(note.body);
  if (blockCount < 1) go(returnTo, "error", "Paste a note with at least one block before filing a count.");
  const line = filedLine(blockCount);
  await prisma.filing.create({
    data: {
      noteId: note.id,
      actorId: user.id,
      blockCount,
      line,
      source: "desk",
    },
  });
  await writeAudit({
    userId: user.id,
    action: "note.file",
    entityType: "Note",
    entityId: note.id,
    meta: { blockCount, line },
  });
  go(returnTo, "notice", `Filed count: ${blockCount}`);
}
