import { logout } from "@/server/auth-actions";
import type { SessionUser } from "@/lib/types";
import { ThemeToggle } from "@/components/theme-toggle";

const siteLinks = [
  ["/sample", "Sample"],
  ["/aim", "Aim"],
  ["/lines", "Lines"],
  ["/match", "Match"],
  ["/blog", "Journal"],
  ["/pricing", "Pricing"],
  ["/faq", "Questions"],
];

const deskLinks = [
  ["/board", "Board"],
  ["/scenes", "Scenes"],
  ["/picks", "Picks"],
  ["/filings", "Filings"],
  ["/notices", "Notices"],
  ["/export", "CSV"],
  ["/guide", "Guide"],
  ["/profile", "Profile"],
];

const adminLinks = [
  ["/admin", "Overview"],
  ["/admin/scenes", "Scenes"],
  ["/admin/picks", "Picks"],
  ["/admin/filings", "Filings"],
  ["/admin/users", "Accounts"],
  ["/admin/roles", "Roles"],
  ["/admin/jobs", "Jobs"],
  ["/admin/blog", "Journal"],
  ["/admin/contacts", "Messages"],
  ["/admin/settings", "Settings"],
  ["/admin/audit", "Audit"],
  ["/admin/export", "CSV"],
];

function Mark() {
  return (
    <span className="mark" aria-hidden="true">
      <i />
      <i />
    </span>
  );
}

function Nav({ links, path }: { links: string[][]; path: string }) {
  const ranked = [...links].sort((a, b) => b[0].length - a[0].length);
  const active = ranked.find(([href]) => path === href || path.startsWith(`${href}/`))?.[0] ?? "";
  return (
    <nav className="nav" aria-label="Sections">
      {links.map(([href, label]) => (
        <a key={href} href={href} aria-current={href === active ? "page" : undefined}>
          {label}
        </a>
      ))}
    </nav>
  );
}

export function SiteShell({
  children,
  path,
  user,
}: {
  children: React.ReactNode;
  path: string;
  user: SessionUser | null;
}) {
  return (
    <>
      <header className="deskbar">
        <div className="deskbar-row wrap-wide">
          <a className="brand" href="/">
            <Mark />
            <strong>Scene Choice</strong>
          </a>
          <Nav links={siteLinks} path={path} />
          <div className="cluster">
            <ThemeToggle />
            {user ? (
              <a className="btn" href={user.role === "USER" ? "/board" : "/admin"}>
                Open the desk
              </a>
            ) : (
              <>
                <a className="btn btn-ghost" href="/login">
                  Sign in
                </a>
                <a className="btn" href="/register">
                  Open a desk
                </a>
              </>
            )}
          </div>
        </div>
      </header>
      {children}
      <footer className="site-footer">
        <div className="wrap-wide">
          <p>Scene Choice keeps an aim on the slate column and two workplace lines on the clay column.</p>
          <nav aria-label="Footer">
            <a href="/about">About</a>
            <a href="/features">Features</a>
            <a href="/how-it-works">How it works</a>
            <a href="/sample">Sample</a>
            <a href="/contact">Contact</a>
            <a href="/privacy">Privacy</a>
            <a href="/terms">Terms</a>
            <a href="/disclaimer">Disclaimer</a>
            <a href="/accessibility">Accessibility</a>
          </nav>
          <p>
            Imran Ahmed · <a href="mailto:me@imrandev.bd">me@imrandev.bd</a> ·{" "}
            <a href="https://github.com/imranbru99">github.com/imranbru99</a>
          </p>
        </div>
      </footer>
    </>
  );
}

export function DeskShell({ user, path, children }: { user: SessionUser; path: string; children: React.ReactNode }) {
  return (
    <>
      <header className="deskbar">
        <div className="deskbar-row wrap-wide">
          <a className="brand" href="/board">
            <Mark />
            <strong>Scene Choice</strong>
          </a>
          <Nav links={deskLinks} path={path} />
          <div className="cluster">
            {user.role === "ADMIN" || user.role === "STAFF" ? (
              <a className="btn btn-ghost" href="/admin">
                Admin
              </a>
            ) : null}
            <ThemeToggle />
            <form action={logout}>
              <button className="btn btn-ghost" type="submit">
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>
      {children}
      <footer className="site-footer">
        <div className="wrap-wide">
          <p>
            Signed in as {user.name} ({user.role}). A pick is A or B. The filing sentence is written by AIM_FILE.
          </p>
        </div>
      </footer>
    </>
  );
}

export function AdminShell({ user, path, children }: { user: SessionUser; path: string; children: React.ReactNode }) {
  return (
    <>
      <header className="deskbar">
        <div className="deskbar-row wrap-wide">
          <a className="brand" href="/admin">
            <Mark />
            <strong>Scene Choice</strong>
          </a>
          <Nav links={adminLinks} path={path} />
          <div className="cluster">
            <a className="btn btn-ghost" href="/board">
              Desk
            </a>
            <ThemeToggle />
            <form action={logout}>
              <button className="btn btn-ghost" type="submit">
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>
      {children}
      <footer className="site-footer">
        <div className="wrap-wide">
          <p>
            {user.name} · {user.role}. Staff can add scenes and run AIM_FILE. Staff cannot edit roles or delete accounts.
          </p>
        </div>
      </footer>
    </>
  );
}
