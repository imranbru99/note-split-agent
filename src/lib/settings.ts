import { APP_TAGLINE } from "./constants";
import { prisma } from "./prisma";

export async function readSettings() {
  const rows = await prisma.setting.findMany();
  const map = Object.fromEntries(rows.map((row) => [row.key, row.value]));
  return {
    tagline: map.tagline || APP_TAGLINE,
    supportNote: map.supportNote || "Messages stay on this desk. Note Split does not send email.",
  };
}
