import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Tharidu - Full-Stack & Data Engineer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OG() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 80, background: "#0A0E14", color: "#C7CEDB" }}>
        <div style={{ display: "flex", fontSize: 30, color: "#2DD4BF" }}>Full-Stack | Data Engineering</div>
        <div style={{ display: "flex", fontSize: 92, fontWeight: 700, marginTop: 24 }}>Tharidu</div>
        <div style={{ display: "flex", fontSize: 40, color: "#8A93A6", marginTop: 24 }}>Building products end-to-end: code and data.</div>
        <div style={{ display: "flex", marginTop: 48, height: 6, width: 220, background: "linear-gradient(90deg,#2DD4BF,#8B7CF6)" }} />
      </div>
    ),
    { ...size }
  );
}