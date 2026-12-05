import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="wrap page">
      <p className="kicker">Missing page</p>
      <h1>That page is not on the desk</h1>
      <p>The address does not match a public page, a scene, or an admin screen. Check the link, or return to the slate and clay columns.</p>
      <div className="actions">
        <Link className="btn" href="/">
          Home
        </Link>
        <Link className="btn btn-ghost" href="/sample">
          Sample scene
        </Link>
      </div>
    </main>
  );
}
