"use server";

import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { requireUser, setSession } from "@/lib/session";
import { writeAudit } from "@/lib/audit";
import { go, requirePassword, requireText, text } from "@/lib/form";

export async function updateAccount(formData: FormData) {
  const user = await requireUser();
  const name = requireText(text(formData.get("name")), "Name", 2, 80);
  const title = text(formData.get("title")).slice(0, 80);
  if (!name.ok) go("/desk/account", "error", name.error);
  await prisma.user.update({ where: { id: user.id }, data: { name: name.value, title } });
  await setSession({ id: user.id, email: user.email, name: name.value, role: user.role });
  await writeAudit({ userId: user.id, action: "account.update", entityType: "User", entityId: user.id });
  go("/desk/account", "notice", "Account updated.");
}

export async function changePassword(formData: FormData) {
  const user = await requireUser();
  const current = text(formData.get("current"));
  const next = requirePassword(text(formData.get("next")));
  if (!next.ok) go("/desk/account", "error", next.error);
  const row = await prisma.user.findUnique({ where: { id: user.id } });
  if (!row || !(await bcrypt.compare(current, row.passwordHash))) {
    go("/desk/account", "error", "Current password did not match.");
  }
  await prisma.user.update({ where: { id: user.id }, data: { passwordHash: await bcrypt.hash(next.value, 10) } });
  await writeAudit({ userId: user.id, action: "account.password", entityType: "User", entityId: user.id });
  go("/desk/account", "notice", "Password changed.");
}
