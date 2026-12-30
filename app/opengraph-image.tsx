import { ImageResponse } from "next/og";
import { site } from "@/lib/content";

export const alt = `${site.name} | ${site.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Uses the font bundled with next/og, so nothing is fetched from the network.
export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          padding: 80,
          backgroundColor: "#0b0d10",
          backgroundImage: "radial-gradient(circle at 85% 10%, rgba(255,138,61,0.32), rgba(11,13,16,0) 55%)",
          color: "#f1ede6",
        }}
      >
        <div style={{ width: 96, height: 8, backgroundColor: "#ff8a3d", marginBottom: 40 }} />
        <div style={{ fontSize: 132, letterSpacing: -5, lineHeight: 1 }}>{site.name}</div>
        <div style={{ fontSize: 52, color: "#a5a8ae", marginTop: 24 }}>{site.role}</div>
      </div>
    ),
    size,
  );
}
