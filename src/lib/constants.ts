export const APP_NAME = "Note Split";
export const APP_TAGLINE = "Paste a note. Blank lines become the split. The filed number is the block count.";
export const COOKIE = "note_split_session";

export const ROLES = ["ADMIN", "STAFF", "USER"] as const;

export const ROLE_LABEL: Record<(typeof ROLES)[number], string> = {
  ADMIN: "Administrator",
  STAFF: "Staff",
  USER: "Keeper",
};

export const ROLE_BLURB: Record<(typeof ROLES)[number], string> = {
  ADMIN: "Edits roles, deletes users, and files every open note.",
  STAFF: "Reads every pad, files open splits, and answers messages. Cannot edit roles or delete users.",
  USER: "Pastes their own notes and files the block count when split is on.",
};
