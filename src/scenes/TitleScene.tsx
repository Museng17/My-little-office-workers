import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";

export const TitleScene: React.FC<{
  title: string;
  date: string;
}> = ({ title, date }) => {
  const frame = useCurrentFrame();

  const titleOpacity = interpolate(frame, [0, 20], [0, 1], {
    extrapolateRight: "clamp",
  });
  const titleY = interpolate(frame, [0, 20], [30, 0], {
    extrapolateRight: "clamp",
  });
  const dateOpacity = interpolate(frame, [15, 35], [0, 1], {
    extrapolateRight: "clamp",
  });
  const lineWidth = interpolate(frame, [10, 40], [0, 600], {
    extrapolateRight: "clamp",
  });
  const labelOpacity = interpolate(frame, [5, 20], [0, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(135deg, #0f0d1a 0%, #1a1333 50%, #0d1117 100%)",
        justifyContent: "center",
        alignItems: "center",
        fontFamily:
          "system-ui, -apple-system, 'Apple SD Gothic Neo', sans-serif",
      }}
    >
      {/* Dot grid pattern */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.03) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      />

      {/* Vignetting */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.4) 100%)",
        }}
      />

      <div
        style={{
          opacity: labelOpacity,
          fontSize: 16,
          color: "#a78bfa",
          fontWeight: 600,
          letterSpacing: 4,
          marginBottom: 20,
        }}
      >
        MEETING BRIEFING
      </div>

      <div
        style={{
          opacity: titleOpacity,
          transform: `translateY(${titleY}px)`,
          fontSize: 52,
          fontWeight: 700,
          color: "white",
          textAlign: "center",
          marginBottom: 16,
          maxWidth: 1200,
          lineHeight: 1.3,
        }}
      >
        {title}
      </div>

      <div
        style={{
          width: lineWidth,
          height: 3,
          background:
            "linear-gradient(90deg, transparent, #7c3aed, #ec4899, transparent)",
          marginBottom: 20,
        }}
      />

      <div
        style={{
          opacity: dateOpacity,
          fontSize: 22,
          color: "#94a3b8",
        }}
      >
        {date}
      </div>
    </AbsoluteFill>
  );
};
