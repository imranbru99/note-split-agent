import Link from "next/link";
import { headers } from "next/headers";
import type { ReactNode } from "react";
import { ThemeToggle } from "./theme-toggle";
import { logout } from "@/server/auth-actions";
import { APP_NAME } from "@/lib/constants";
import { getCurrentUser } from "@/lib/session";
import { canManage } from "@/lib/access";

function Brand() {
  return (
    <Link className="brand" href="/">
      <span className="mark" aria-hidden="true">
        <span />
        <span />
        <span />
      </span>
      {APP_NAME}
    </Link>
  );
}

async function currentPath() {
  return (await headers()).get("x-pathname") || "";
}

function on(path: string, href: string) {
  if (href === "/desk" || href === "/admin" || href === "/") return path === href;
  return path === href || path.startsWith(`${href}/`);
}

export async function MarketingShell({ children }: { children: ReactNode }) {
  const [path, user] = await Promise.all([currentPath(), getCurrentUser()]);
  const links = [
    ["/method", "Method"],
    ["/examples", "Examples"],
    ["/pricing", "Pricing"],
    ["/blog", "Journal"],
    ["/faq", "FAQ"],
    ["/about", "About"],
  ];
  return (
    <>
      <header className="graphite-bar">
        <div className="bar-inner">
          <Brand />
          <nav className="nav" aria-label="Public">
            {links.map(([href, label]) => (
              <Link key={href} href={href} aria-current={on(path, href) ? "page" : undefined}>{label}</Link>
            ))}
          </nav>
          <div className="bar-actions">
            <ThemeToggle />
            {user ? <Link className="btn btn-small" href="/desk">Desk</Link> : <Link className="btn btn-small" href="/login">Sign in</Link>}
          </div>
        </div>
      </header>
      <main id="main">{children}</main>
      <footer className="site-footer">
        <div className="wrap footer-grid">
          <div>
            <strong>{APP_NAME}</strong>
            <p>A pasted note, split on blank lines, filed as a block count. No summary.</p>
          </div>
          <div className="cluster">
            <Link href="/contact">Contact</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
          </div>
        </div>
      </footer>
    </>
  );
}

export async function DeskShell({
  user,
  children,
}: {
  user: { name: string; role: "ADMIN" | "STAFF" | "USER" };
  children: ReactNode;
}) {
  const path = await currentPath();
  const links = [
    ["/desk", "Today"],
    ["/desk/notes", "Notes"],
    ["/desk/pads", "Pads"],
    ["/desk/filings", "Filings"],
    ["/desk/export", "CSV"],
    ["/desk/account", "Account"],
  ];
  return (
    <>
      <header className="graphite-bar">
        <div className="bar-inner">
          <Brand />
          <nav className="nav" aria-label="Desk">
            {links.map(([href, label]) => (
              <Link key={href} href={href} aria-current={on(path, href) ? "page" : undefined}>{label}</Link>
            ))}
            {canManage(user.role) ? <Link href="/admin" aria-current={on(path, "/admin") ? "page" : undefined}>Admin</Link> : null}
          </nav>
          <div className="bar-actions">
            <span className="who">{user.name}</span>
            <ThemeToggle />
            <form action={logout}><button className="btn btn-secondary btn-small" type="submit">Sign out</button></form>
          </div>
        </div>
      </header>
      <main id="main" className="page">{children}</main>
    </>
  );
}

export async function AdminShell({
  user,
  children,
}: {
  user: { name: string; role: "ADMIN" | "STAFF" | "USER" };
  children: ReactNode;
}) {
  const path = await currentPath();
  const links = [
    ["/admin", "Overview"],
    ["/admin/users", "Users"],
    ["/admin/notes", "Notes"],
    ["/admin/pads", "Pads"],
    ["/admin/filings", "Filings"],
    ["/admin/plans", "Plans"],
    ["/admin/blog", "Journal"],
    ["/admin/contacts", "Messages"],
    ["/admin/jobs", "Jobs"],
    ["/admin/audit", "Audit"],
    ["/admin/settings", "Settings"],
  ];
  return (
    <>
      <header className="graphite-bar">
        <div className="bar-inner">
          <Brand />
          <nav className="nav" aria-label="Admin">
            {links.map(([href, label]) => (
              <Link key={href} href={href} aria-current={on(path, href) ? "page" : undefined}>{label}</Link>
            ))}
          </nav>
          <div className="bar-actions">
            <span className="who">{user.name}</span>
            <ThemeToggle />
            <Link className="btn btn-secondary btn-small" href="/desk">Desk</Link>
            <form action={logout}><button className="btn btn-secondary btn-small" type="submit">Sign out</button></form>
          </div>
        </div>
      </header>
      <main id="main" className="page">{children}</main>
    </>
  );
}
