import { ImageResponse } from "next/og";

export const alt = "AIE Learn — 542 materi AI engineering dalam 20 fase";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "72px",
          backgroundColor: "#F6F8F8",
          color: "#14201F",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ fontSize: 34, color: "#0F766E", fontWeight: 700 }}>
          AIE Learn
        </div>
        <div
          style={{
            marginTop: 24,
            fontSize: 68,
            lineHeight: 1.1,
            fontWeight: 700,
            maxWidth: 900,
          }}
        >
          Belajar AI engineering dalam Bahasa Indonesia
        </div>
        <div style={{ marginTop: 32, fontSize: 32, color: "#5B6B69" }}>
          542 materi dalam 20 fase. Progresmu tersimpan.
        </div>
      </div>
    ),
    size,
  );
}
