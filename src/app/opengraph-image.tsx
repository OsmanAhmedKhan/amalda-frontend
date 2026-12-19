import { ImageResponse } from "next/og";

export const dynamic = "force-static";
export const alt = "AMALDA Legal — Defensible Legal Intelligence by Osman Ahmed Khan";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#000000",
          color: "#FFFFFF",
          padding: "72px",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "16px",
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: "0.2em",
              textTransform: "uppercase",
            }}
          >
            <div style={{ width: 16, height: 16, backgroundColor: "#FFFFFF" }} />
            AMALDA LEGAL
          </div>
          <div
            style={{
              fontSize: 16,
              color: "#A1A1AA",
              letterSpacing: "0.18em",
              textTransform: "uppercase",
            }}
          >
            amaldalegal.pages.dev
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div style={{ fontSize: 68, fontWeight: 700, lineHeight: 1.08, letterSpacing: "-0.03em" }}>
            Defensible Legal Intelligence.
          </div>
          <div style={{ fontSize: 26, color: "#D4D4D8", maxWidth: "900px", lineHeight: 1.4 }}>
            Multi-Agent Contract Risk Auditing · Word-Level Redlines · Clickable Page Citations
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid #333333",
            paddingTop: "28px",
            fontSize: 18,
            color: "#A1A1AA",
            letterSpacing: "0.12em",
            textTransform: "uppercase",
          }}
        >
          <span>Engineered by Osman Ahmed Khan</span>
          <span>osmankhan.pages.dev</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
