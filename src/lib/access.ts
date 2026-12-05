import type { Role } from "@prisma/client";

export function canManage(role: Role) {
  return role === "ADMIN" || role === "STAFF";
}

export function canTouch(user: { id: string; role: Role }, ownerId: string) {
  return canManage(user.role) || user.id === ownerId;
}

export function ownedWhere(user: { id: string; role: Role }) {
  if (canManage(user.role)) return {};
  return { ownerId: user.id };
}
