import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import type { ActionItem } from "../types";

const ITEMS_PER_PAGE = 6;
const COLORS = ["#60a5fa", "#34d399", "#fbbf24", "#fb7185", "#a78bfa", "#fb923c"];

export const ActionItemsScene: React.FC<{
  items: ActionItem[];
}> = ({ items }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const totalPages = Math.ceil(items.length / ITEMS_PER_PAGE);
  const framesPerPage = Math.floor(durationInFrames / totalPages);
  const currentPage = Math.min(
    Math.floor(frame / framesPerPage),
    totalPages - 1,
  );
  const pageLocalFrame = frame - currentPage * framesPerPage;

  const pageItems = items.slice(
    currentPage * ITEMS_PER_PAGE,
    (currentPage + 1) * ITEMS_PER_PAGE,
  );

  const headerOpacity = interpolate(pageLocalFrame, [0, 12], [0, 1], {
    extrapolateRight: "clamp",
  });

  const assignees = [...new Set(items.map((it) => it.assignee))];
  const useGrid = pageItems.length >= 4;

  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(135deg, #0f0d1a 0%, #1a1025 100%)",
        fontFamily:
          "system-ui, -apple-system, 'Apple SD Gothic Neo', sans-serif",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        padding: 80,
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
          opacity: headerOpacity,
          fontSize: 14,
          fontWeight: 600,
          color: "#fbbf2480",
          letterSpacing: 3,
          marginBottom: 12,
        }}
      >
        ACTION ITEMS
      </div>
      <div
        style={{
          opacity: headerOpacity,
          fontSize: 36,
          fontWeight: 700,
          color: "#fbbf24",
          marginBottom: 40,
        }}
      >
        할 일 목록
        {totalPages > 1 && (
          <span
            style={{
              fontSize: 18,
              color: "#a0a0b0",
              marginLeft: 16,
              fontWeight: 400,
            }}
          >
            {currentPage + 1} / {totalPages}
          </span>
        )}
      </div>

      <div
        style={{
          display: useGrid ? "grid" : "flex",
          gridTemplateColumns: useGrid ? "1fr 1fr" : undefined,
          flexDirection: useGrid ? undefined : "column",
          gap: 16,
          maxWidth: useGrid ? 1400 : 1000,
          width: "100%",
        }}
      >
        {pageItems.map((item, i) => {
          const delay = 8 + i * 8;
          const opacity = interpolate(
            pageLocalFrame,
            [delay, delay + 12],
            [0, 1],
            { extrapolateRight: "clamp" },
          );
          const scale = spring({
            frame: Math.max(0, pageLocalFrame - delay),
            fps,
            config: { damping: 14 },
          });
          const color = COLORS[assignees.indexOf(item.assignee) % COLORS.length];

          return (
            <div
              key={`${currentPage}-${i}`}
              style={{
                opacity,
                transform: `scale(${scale})`,
                display: "flex",
                alignItems: "center",
                gap: 18,
                padding: "20px 28px",
                backgroundColor: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: 12,
                backdropFilter: "blur(8px)",
              }}
            >
              {/* Checkbox icon */}
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 8,
                  border: `2px solid ${color}60`,
                  flexShrink: 0,
                }}
              />
              {/* Assignee badge */}
              <div
                style={{
                  minWidth: 90,
                  padding: "6px 16px",
                  borderRadius: 8,
                  backgroundColor: `${color}18`,
                  border: `1px solid ${color}40`,
                  color,
                  fontSize: 18,
                  fontWeight: 600,
                  whiteSpace: "nowrap",
                  textAlign: "center",
                }}
              >
                {item.assignee}
              </div>
              <span style={{ color: "#e2e8f0", fontSize: 26 }}>
                {item.task}
              </span>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
