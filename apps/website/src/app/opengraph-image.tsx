import { ImageResponse } from "next/og";
import { business, locationLabel } from "@/config/business";

export const alt = business.name;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Social sharing image generated at build time from brand values. */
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
          padding: 80,
          background: "#11263d",
          color: "#ffffff",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 88, fontWeight: 800, letterSpacing: 18 }}>{business.shortName}</div>
          <div style={{ fontSize: 30, letterSpacing: 6, color: "#c8e6de" }}>
            {business.descriptor.toUpperCase()}
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ width: 120, height: 6, background: "#087f75" }} />
          <div style={{ fontSize: 44, lineHeight: 1.25, maxWidth: 900 }}>{business.slogan}</div>
          <div style={{ fontSize: 28, color: "#c9d6e2" }}>{locationLabel}</div>
        </div>
      </div>
    ),
    size,
  );
}
