import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div style={{ width: 32, height: 32, display: "flex" }}>
        <div style={{ width: 16, height: 32, background: "#3d4c5c" }} />
        <div style={{ width: 16, height: 32, background: "#c46b4a" }} />
      </div>
    ),
    { ...size },
  );
}
