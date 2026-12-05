import type { ReactNode } from "react";
import type { Metadata } from "next";
import { DeskShell } from "@/components/shells";
import { requireUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Desk",
  robots: { index: false, follow: false },
};

export default async function DeskLayout({ children }: { children: ReactNode }) {
  const user = await requireUser();
  return <DeskShell user={user}>{children}</DeskShell>;
}
