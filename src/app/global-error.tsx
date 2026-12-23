"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          fontFamily: "system-ui, -apple-system, sans-serif",
          backgroundColor: "#FAFAFA",
          color: "#000000",
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "24px",
        }}
      >
        <div
          style={{
            maxWidth: "420px",
            width: "100%",
            background: "#FFFFFF",
            border: "1px solid #D1D1D6",
            padding: "32px",
            textAlign: "center",
          }}
        >
          <h1 style={{ fontSize: "20px", fontWeight: 600, marginBottom: "10px" }}>
            AMALDA Legal
          </h1>
          <p style={{ fontSize: "13px", color: "#666666", marginBottom: "24px", lineHeight: 1.6 }}>
            Something unexpected happened. Please reload the page to continue.
          </p>
          <button
            type="button"
            onClick={() => reset()}
            style={{
              background: "#000000",
              color: "#FFFFFF",
              border: "none",
              padding: "12px 24px",
              fontSize: "11px",
              fontWeight: 700,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              cursor: "pointer",
            }}
          >
            Reload Application
          </button>
        </div>
      </body>
    </html>
  );
}
