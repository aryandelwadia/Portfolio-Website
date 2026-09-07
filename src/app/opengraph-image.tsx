import { ImageResponse } from "next/og";
import { siteConfig } from "@/constants/portfolio";

export const alt = `${siteConfig.name} — Full-Stack Developer`;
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
          background: "#0a0a0a",
          color: "#f4f4f5",
          padding: "64px 72px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              gap: 10,
              fontSize: 28,
              fontWeight: 700,
              letterSpacing: "-0.04em",
            }}
          >
            AD
            <div
              style={{
                width: 10,
                height: 10,
                background: "#3b82f6",
                marginBottom: 4,
              }}
            />
          </div>
          <div style={{ fontSize: 22, color: "rgba(244,244,245,0.55)" }}>{siteConfig.brand}</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div
            style={{
              fontSize: 72,
              fontWeight: 700,
              letterSpacing: "-0.05em",
              lineHeight: 1,
            }}
          >
            {siteConfig.name}
          </div>
          <div
            style={{
              fontSize: 32,
              color: "rgba(244,244,245,0.72)",
              letterSpacing: "-0.02em",
            }}
          >
            Full-Stack Developer
          </div>
          <div style={{ fontSize: 22, color: "#60a5fa" }}>
            React · Next.js · Node · TypeScript
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: 22,
            color: "rgba(244,244,245,0.5)",
          }}
        >
          <div>Based in India</div>
          <div>{new URL(siteConfig.url).host}</div>
        </div>
      </div>
    ),
    { ...size },
  );
}
