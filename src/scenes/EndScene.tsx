import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
} from "remotion";

export const EndScene: React.FC<{
  title: string;
  date: string;
  decisionCount?: number;
  actionItemCount?: number;
  presenters?: string[];
}> = ({ title, date, decisionCount = 0, actionItemCount = 0, presenters = [] }) => {
  const frame = useCurrentFrame();

  const opacity = interpolate(frame, [0, 20], [0, 1], {
    extrapolateRight: "clamp",
  });
  const lineWidth = interpolate(frame, [5, 30], [0, 400], {
    extrapolateRight: "clamp",
  });
  const statsOpacity = interpolate(frame, [20, 35], [0, 1], {
    extrapolateRight: "clamp",
  });
  const presenterOpacity = interpolate(frame, [30, 45], [0, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(135deg, #0f0d1a 0%, #1a1333 50%, #0d1117 100%)",
        fontFamily:
          "system-ui, -apple-system, 'Apple SD Gothic Neo', sans-serif",
        justifyContent: "center",
        alignItems: "center",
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
          opacity,
          fontSize: 48,
          fontWeight: 700,
          color: "white",
          marginBottom: 12,
        }}
      >
        보고를 마칩니다
      </div>

      <div
        style={{
          width: lineWidth,
          height: 3,
          background:
            "linear-gradient(90deg, transparent, #7c3aed, #ec4899, transparent)",
          marginBottom: 24,
        }}
      />

      <div
        style={{
          opacity: interpolate(frame, [15, 30], [0, 1], {
            extrapolateRight: "clamp",
          }),
          fontSize: 20,
          color: "#64748b",
          textAlign: "center",
          marginBottom: 24,
        }}
      >
        {title} | {date}
      </div>

      {/* Summary stats */}
      {(decisionCount > 0 || actionItemCount > 0) && (
        <div
          style={{
            opacity: statsOpacity,
            display: "flex",
            gap: 32,
            marginBottom: 24,
          }}
        >
          {decisionCount > 0 && (
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 32, fontWeight: 700, color: "#34d399" }}>{decisionCount}</div>
              <div style={{ fontSize: 14, color: "#64748b", letterSpacing: 1 }}>DECISIONS</div>
            </div>
          )}
          {actionItemCount > 0 && (
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 32, fontWeight: 700, color: "#fbbf24" }}>{actionItemCount}</div>
              <div style={{ fontSize: 14, color: "#64748b", letterSpacing: 1 }}>ACTION ITEMS</div>
            </div>
          )}
        </div>
      )}

      {/* Presenters */}
      {presenters.length > 0 && (
        <div
          style={{
            opacity: presenterOpacity,
            display: "flex",
            gap: 12,
          }}
        >
          {presenters.map((p, i) => (
            <div
              key={i}
              style={{
                padding: "4px 14px",
                borderRadius: 20,
                backgroundColor: "rgba(255,255,255,0.06)",
                border: "1px solid rgba(255,255,255,0.1)",
                color: "#94a3b8",
                fontSize: 14,
              }}
            >
              {p}
            </div>
          ))}
        </div>
      )}
    </AbsoluteFill>
  );
};
