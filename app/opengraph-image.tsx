import { ImageResponse } from "next/og";

export const alt = "BO Studio — Video, AI systems and websites";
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
          padding: "64px 72px",
          background: "radial-gradient(circle at 82% 28%, rgba(197,255,61,0.22), transparent 48%), #08090B",
          color: "#F5F4F0",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
            <svg viewBox="0 0 100 52" width="76" height="40" fill="#C5FF3D">
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M 0 0 H 26 C 35.5 0 40.5 5.5 40.5 13.5 C 40.5 19.8 36.5 24.2 29.5 25.5 C 37.5 27 42.5 32.2 42.5 40.5 C 42.5 49 35.8 52 26 52 H 0 V 0 Z M 12 10 V 20 H 24.5 C 28.5 20 30.5 18 30.5 15 C 30.5 12 28.5 10 24.5 10 H 12 Z M 12 30 V 42 H 25.5 C 29.8 42 32 39.8 32 36 C 32 32.2 29.8 30 25.5 30 H 12 Z M 74 0 C 88.36 0 100 11.64 100 26 C 100 40.36 88.36 52 74 52 C 59.64 52 48 40.36 48 26 C 48 11.64 59.64 0 74 0 Z M 74 12 C 66.27 12 60 18.27 60 26 C 60 33.73 66.27 40 74 40 C 81.73 40 88 33.73 88 26 C 88 18.27 81.73 12 74 12 Z"
              />
            </svg>
            <span style={{ fontSize: "22px", fontWeight: 700, letterSpacing: "0.22em" }}>STUDIO®</span>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              border: "1px solid rgba(245,244,240,0.22)",
              borderRadius: "999px",
              padding: "10px 20px",
              fontSize: "16px",
              letterSpacing: "0.14em",
            }}
          >
            <span style={{ width: "10px", height: "10px", borderRadius: "999px", background: "#C5FF3D" }} />
            <span>SFAX, TUNISIA · WORLDWIDE</span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div style={{ display: "flex", flexDirection: "column", fontSize: "84px", fontWeight: 800, lineHeight: 0.96, letterSpacing: "-0.04em" }}>
            <span>WE MAKE</span>
            <span>DIGITAL</span>
            <div style={{ display: "flex" }}>
              <span>MATTER</span>
              <span style={{ color: "#C5FF3D" }}>.</span>
            </div>
          </div>
          <div style={{ fontSize: "24px", color: "#858585", letterSpacing: "0.06em" }}>
            VIDEO PRODUCTION · AI AUTOMATION · WEB DEVELOPMENT
          </div>
        </div>
      </div>
    ),
    size,
  );
}
