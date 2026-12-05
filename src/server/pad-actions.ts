"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { canTouch } from "@/lib/access";
import { writeAudit } from "@/lib/audit";
import { dbError, go, requireText, text } from "@/lib/form";

export async function createPad(formData: FormData) {
  const user = await requireUser();
  const name = requireText(text(formData.get("name")), "Name", 2, 80);
  const detail = text(formData.get("detail"));
  if (!name.ok) go("/desk/pads/new", "error", name.error);
  if (detail.length > 240) go("/desk/pads/new", "error", "Detail needs 240 characters or fewer.");
  let padId = "";
  try {
    const pad = await prisma.pad.create({
      data: { name: name.value, detail, ownerId: user.id },
    });
    padId = pad.id;
    await writeAudit({ userId: user.id, action: "pad.create", entityType: "Pad", entityId: pad.id });
  } catch (error) {
    go("/desk/pads/new", "error", dbError(error, "Could not save that pad."));
  }
  redirect(`/desk/pads/${padId}`);
}

export async function updatePad(formData: FormData) {
  const user = await requireUser();
  const id = text(formData.get("id"));
  const pad = await prisma.pad.findUnique({ where: { id } });
  if (!pad || !canTouch(user, pad.ownerId)) go("/desk/pads", "error", "That pad was not found.");
  const name = requireText(text(formData.get("name")), "Name", 2, 80);
  const detail = text(formData.get("detail"));
  if (!name.ok) go(`/desk/pads/${id}`, "error", name.error);
  if (detail.length > 240) go(`/desk/pads/${id}`, "error", "Detail needs 240 characters or fewer.");
  try {
    await prisma.pad.update({ where: { id }, data: { name: name.value, detail } });
    await writeAudit({ userId: user.id, action: "pad.update", entityType: "Pad", entityId: id });
  } catch (error) {
    go(`/desk/pads/${id}`, "error", dbError(error, "Could not update that pad."));
  }
  go(`/desk/pads/${id}`, "notice", "Pad updated.");
}

export async function deletePad(formData: FormData) {
  const user = await requireUser();
  const id = text(formData.get("id"));
  const pad = await prisma.pad.findUnique({ where: { id }, include: { _count: { select: { notes: true } } } });
  if (!pad || !canTouch(user, pad.ownerId)) go("/desk/pads", "error", "That pad was not found.");
  if (text(formData.get("confirm")) !== "yes") {
    go(`/desk/pads/${id}`, "error", "Confirm the delete before the pad is removed.");
  }
  try {
    await prisma.note.updateMany({ where: { padId: id }, data: { padId: null } });
    await prisma.pad.delete({ where: { id } });
    await writeAudit({
      userId: user.id,
      action: "pad.delete",
      entityType: "Pad",
      entityId: id,
      meta: { notes: pad._count.notes },
    });
  } catch (error) {
    go(`/desk/pads/${id}`, "error", dbError(error, "Could not delete that pad."));
  }
  go("/desk/pads", "notice", "Pad deleted. Its notes stayed on the desk.");
}
