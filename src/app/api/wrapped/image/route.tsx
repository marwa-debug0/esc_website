import { ImageResponse } from "next/og";

export const runtime = "edge";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const year = searchParams.get("year") || String(new Date().getFullYear());
  const label = searchParams.get("label") || "ESC WRAPPED";
  const value = searchParams.get("value") || "";
  const sub = searchParams.get("sub") || "ENSIAS Sports Club · Rabat";

  return new ImageResponse(
    (
      <div
        style={{
          width: "1080px",
          height: "1920px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#0B0B0C",
          color: "#F3EFE6",
          padding: "96px 84px",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div
            style={{
              fontSize: 36,
              fontWeight: 900,
              letterSpacing: "0.18em",
              color: "#AF0305",
              textTransform: "uppercase",
            }}
          >
            ESC WRAPPED {year}
          </div>
          <div
            style={{
              border: "3px solid #F3EFE6",
              padding: "10px 24px",
              fontSize: 24,
              fontWeight: 700,
              letterSpacing: "0.12em",
            }}
          >
            ENSIAS T3ICH
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "36px" }}>
          <div
            style={{
              fontSize: 44,
              fontWeight: 800,
              letterSpacing: "0.12em",
              color: "#A8A298",
              textTransform: "uppercase",
            }}
          >
            {label}
          </div>
          <div
            style={{
              fontSize: value.length > 10 ? 112 : 210,
              fontWeight: 900,
              lineHeight: 0.95,
              color: "#F3EFE6",
              textTransform: "uppercase",
            }}
          >
            {value}
          </div>
          <div
            style={{
              width: "180px",
              height: "10px",
              backgroundColor: "#AF0305",
            }}
          />
          <div style={{ fontSize: 38, color: "#E6E1D6", lineHeight: 1.3 }}>{sub}</div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "2px solid #262523",
            paddingTop: "40px",
            fontSize: 28,
            color: "#A8A298",
          }}
        >
          <div>ENSIAS Sports Club · Rabat</div>
          <div style={{ color: "#AF0305", fontWeight: 800 }}>SINCE 2020</div>
        </div>
      </div>
    ),
    { width: 1080, height: 1920 }
  );
}
