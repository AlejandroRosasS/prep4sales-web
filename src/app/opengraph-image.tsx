import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "Prep4Sales: software para vender más en Latinoamérica";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OG() {
  const logo = await readFile(join(process.cwd(), "public/brand/prep4sales-on-dark.png"));
  const src = `data:image/png;base64,${logo.toString("base64")}`;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 80, background: "#002A5C", color: "#fff" }}>
        <img src={src} width={450} height={65} alt="" />
        <div style={{ fontSize: 64, fontWeight: 800, marginTop: 60, lineHeight: 1.1 }}>Software para vender más.</div>
        <div style={{ fontSize: 64, fontWeight: 800, color: "#2BC3F9", lineHeight: 1.1 }}>Y saber cuánto vas a vender.</div>
        <div style={{ fontSize: 30, marginTop: 40, color: "#c9d6e8" }}>Qoti · Shopin</div>
      </div>
    ),
    size,
  );
}
