import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

export const SectionTitleScene: React.FC<{
  sectionNumber: number;
  sectionTitle: string;
}> = ({ sectionNumber, sectionTitle }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const labelOpacity = interpolate(frame, [0, 12], [0, 1], {
    extrapolateRight: "clamp",
  });
  const titleScale = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: { damping: 14 },
  });
  const titleOpacity = interpolate(frame, [8, 22], [0, 1], {
    extrapolateRight: "clamp",
  });
  const lineWidth = interpolate(frame, [12, 35], [0, 360], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(135deg, #1a1040 0%, #2d1b69 50%, #1a1040 100%)",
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

      {/* Glow */}
      <div
        style={{
          position: "absolute",
          width: 500,
          height: 500,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(167,139,250,0.12), transparent 70%)",
          filter: "blur(40px)",
        }}
      />

      {/* Section label */}
      <div
        style={{
          opacity: labelOpacity,
          fontSize: 18,
          color: "#a78bfa",
          letterSpacing: 6,
          fontWeight: 600,
          marginBottom: 16,
        }}
      >
        SECTION {String(sectionNumber).padStart(2, "0")}
      </div>

      {/* Decorative line */}
      <div
        style={{
          width: lineWidth,
          height: 3,
          background:
            "linear-gradient(90deg, transparent, #a78bfa, #ec4899, #a78bfa, transparent)",
          marginBottom: 20,
        }}
      />

      {/* Title */}
      <div
        style={{
          opacity: titleOpacity,
          transform: `scale(${titleScale})`,
          fontSize: 44,
          fontWeight: 700,
          color: "white",
          textAlign: "center",
          maxWidth: 1200,
          lineHeight: 1.4,
        }}
      >
        {sectionTitle}
      </div>
    </AbsoluteFill>
  );
};
