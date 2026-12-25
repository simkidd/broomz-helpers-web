import { ImageResponse } from "next/og";

export const alt = "Broomz Helpers — Protecting Spaces. Protecting Lives.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: 80,
        background: "#071B3B",
        color: "white",
        fontFamily: "serif",
      }}
    >
      <div
        style={{
          fontSize: 28,
          letterSpacing: 8,
          color: "#C69A36",
          textTransform: "uppercase",
        }}
      >
        Broomz Empire Limited
      </div>
      <div
        style={{
          fontSize: 96,
          fontWeight: 700,
          marginTop: 24,
          display: "flex",
        }}
      >
        Broomz&nbsp;<span style={{ color: "#C69A36" }}>Helpers</span>
      </div>
      <div
        style={{
          fontSize: 40,
          marginTop: 28,
          fontStyle: "italic",
          color: "rgba(255,255,255,0.8)",
        }}
      >
        Protecting Spaces. Protecting Lives.
      </div>
      <div
        style={{
          marginTop: "auto",
          height: 6,
          width: 160,
          background: "#C69A36",
        }}
      />
    </div>,
    size,
  );
}
