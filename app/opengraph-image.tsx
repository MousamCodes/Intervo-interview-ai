import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "Intervo · Practice job interviews with a real-time voice AI";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const bars = [18, 34, 56, 80, 62, 96, 70, 44, 88, 58, 30, 66, 92, 50, 26, 40, 72, 36, 20];
const chips = ["Live voice interviews", "Scored in 5 categories", "Instant written feedback"];

export default async function Image() {
  const logo = await readFile(join(process.cwd(), "public/logo.svg"));
  const logoSrc = `data:image/svg+xml;base64,${logo.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "70px 80px",
          background: "#020408",
          backgroundImage:
            "radial-gradient(circle at 85% 10%, rgba(202,197,254,0.28), transparent 45%), radial-gradient(circle at 0% 100%, rgba(202,197,254,0.12), transparent 40%)",
          color: "#f5f5f7",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logoSrc} width={58} height={50} alt="" />
          <div style={{ fontSize: 46, fontWeight: 700, color: "#cac5fe" }}>Intervo</div>
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", flexDirection: "column", maxWidth: 680 }}>
            <div style={{ fontSize: 66, fontWeight: 700, lineHeight: 1.08, letterSpacing: -1.5 }}>
              Practice job interviews with a voice AI.
            </div>
            <div style={{ fontSize: 28, color: "#b4b4c2", marginTop: 22, lineHeight: 1.4 }}>
              Talk to an AI interviewer, get scored, and see exactly what to improve.
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 7, height: 120 }}>
            {bars.map((h, i) => (
              <div
                key={i}
                style={{ width: 9, height: h * 1.2, borderRadius: 9, background: i % 3 === 0 ? "#cac5fe" : "rgba(202,197,254,0.45)" }}
              />
            ))}
          </div>
        </div>

        <div style={{ display: "flex", gap: 14 }}>
          {chips.map((c) => (
            <div
              key={c}
              style={{
                display: "flex",
                fontSize: 25,
                padding: "10px 22px",
                borderRadius: 999,
                border: "2px solid rgba(202,197,254,0.3)",
                background: "rgba(202,197,254,0.08)",
                color: "#dddfff",
              }}
            >
              {c}
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size },
  );
}
