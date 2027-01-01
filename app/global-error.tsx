"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body style={{ margin: 0, background: "#09090B", color: "#FDF8F0", fontFamily: "system-ui, sans-serif" }}>
        <main style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
          <div style={{ width: "100%", maxWidth: 420, border: "1px solid rgba(212,165,74,0.2)", background: "#18181B", borderRadius: 16, padding: 32, textAlign: "center" }}>
            <p style={{ margin: 0, fontSize: 12, letterSpacing: "0.24em", color: "#D4A54A", fontWeight: 600 }}>MYSIQRA HRMS</p>
            <h1 style={{ margin: "16px 0 0", fontSize: 28, lineHeight: 1.2 }}>Something went wrong</h1>
            <p style={{ margin: "12px 0 0", fontSize: 14, lineHeight: 1.7, color: "rgba(253,248,240,0.72)" }}>
              The app couldn’t load this page. Please try again.
            </p>
            {error?.digest ? <p style={{ margin: "12px 0 0", fontSize: 12, color: "rgba(253,248,240,0.45)" }}>Error reference: {error.digest}</p> : null}
            <div style={{ marginTop: 24, display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
              <button onClick={reset} style={{ border: 0, borderRadius: 10, padding: "10px 16px", background: "#D4A54A", color: "#1A1408", fontWeight: 600, cursor: "pointer" }}>Try again</button>
              <a href="/login" style={{ border: "1px solid rgba(212,165,74,0.3)", borderRadius: 10, padding: "10px 16px", color: "#FDF8F0", textDecoration: "none" }}>Go to sign in</a>
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}
