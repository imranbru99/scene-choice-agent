"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "Palatino Linotype, Georgia, serif", margin: 0 }}>
        <main id="main" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", minHeight: "100vh" }}>
          <section style={{ background: "#3d4c5c", color: "#f4f7f8", padding: "4rem 1.5rem" }}>
            <h1>Scene Choice needs another try</h1>
            <p>The whole page failed to render. Your scenes are still stored.</p>
          </section>
          <section style={{ background: "#c46b4a", color: "#2a1812", padding: "4rem 1.5rem" }}>
            <p>Try again when the desk responds. The slate column and the clay column will return with the aim and the two lines.</p>
            <button type="button" onClick={() => reset()} style={{ padding: "0.55rem 0.95rem", borderRadius: 999, border: 0 }}>
              Try again
            </button>
          </section>
        </main>
      </body>
    </html>
  );
}
