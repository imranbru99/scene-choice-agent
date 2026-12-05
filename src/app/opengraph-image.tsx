import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", fontFamily: "Georgia, serif" }}>
        <div style={{ display: "flex", flexDirection: "column", width: "50%", background: "#3d4c5c", color: "#f4f7f8", padding: 56 }}>
          <div style={{ fontSize: 22, letterSpacing: 3 }}>SCENE CHOICE</div>
          <div style={{ fontSize: 48, marginTop: 28, lineHeight: 1.15 }}>Ask a colleague for the date the draft is due.</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", width: "50%", background: "#c46b4a", color: "#2a1812", padding: 56, fontSize: 32, lineHeight: 1.3 }}>
          <div>A. Could you tell me the deadline for the draft?</div>
          <div style={{ marginTop: 28 }}>B. The coffee machine on the third floor is being cleaned.</div>
        </div>
      </div>
    ),
    { ...size },
  );
}
