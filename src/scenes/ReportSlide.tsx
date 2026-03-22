import { AbsoluteFill, Audio, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import type { ReportSegment } from "../types";
import { getPresenterColor } from "../types";
import { Presenter } from "../components/Presenter";

export const ReportSlide: React.FC<{
  segment: ReportSegment;
  presenters: string[];
}> = ({ segment, presenters }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const color = getPresenterColor(segment.presenter, presenters);
  const hasDecisions = segment.decisions && segment.decisions.length > 0;
  const hasTitle = !!segment.title;

  // Typing slightly ahead of audio (80% of audio duration)
  const totalFrames = segment.audioDurationSeconds
    ? Math.ceil(segment.audioDurationSeconds * 30 * 0.8)
    : segment.narration.length * 1.8;
  const typedChars = Math.floor(
    interpolate(frame, [0, totalFrames], [0, segment.narration.length], {
      extrapolateRight: "clamp",
    }),
  );
  const isTyping = frame < totalFrames;

  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(135deg, #0f0d1a 0%, #1a1333 60%, #141225 100%)",
        fontFamily: "system-ui, -apple-system, 'Apple SD Gothic Neo', sans-serif",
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

      {/* Ambient glow */}
      <div
        style={{
          position: "absolute",
          top: "20%",
          left: hasDecisions ? "60%" : "40%",
          width: 600,
          height: 500,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${color}12, transparent 70%)`,
          filter: "blur(40px)",
        }}
      />

      {hasDecisions ? (
        /* ===== Layout WITH decisions: Mobile whiteboard + post-its ===== */
        (() => {
          const decCount = segment.decisions!.length;
          const postItColors = ["#fef08a", "#93c5fd", "#86efac", "#fda4af", "#c4b5fd", "#fdba74"];
          const postItRotations = [-2, 1.5, -1, 2.5, -1.5, 1];
          const boardLeft = 80;
          const boardRight = 400;
          const boardTop = 30;
          const boardBottom = 260;
          const boardWidth = 1920 - boardLeft - boardRight;
          const boardHeight = 1080 - boardTop - boardBottom;

          return (
            <>
              {/* === Whiteboard stand (legs + wheels) === */}
              <div style={{ position: "absolute", top: boardTop, left: boardLeft, width: boardWidth, height: boardHeight + 80, opacity: interpolate(frame, [0, 10], [0, 1], { extrapolateRight: "clamp" }) }}>

                {/* Board frame (aluminum) */}
                <div style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 80,
                  border: "6px solid #d1d5db",
                  borderRadius: 8,
                  backgroundColor: "#f9fafb",
                  boxShadow: "0 4px 24px rgba(0,0,0,0.25), inset 0 2px 4px rgba(255,255,255,0.9)",
                  overflow: "visible",
                }}>

                  {/* Marker tray */}
                  <div style={{
                    position: "absolute",
                    bottom: -22,
                    left: "15%",
                    right: "15%",
                    height: 18,
                    backgroundColor: "#d1d5db",
                    borderRadius: "0 0 6px 6px",
                    boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 20,
                    paddingBottom: 2,
                  }}>
                    {/* Markers */}
                    <div style={{ width: 60, height: 10, backgroundColor: "#ef4444", borderRadius: 5, transform: "rotate(-3deg)" }} />
                    <div style={{ width: 55, height: 10, backgroundColor: "#3b82f6", borderRadius: 5, transform: "rotate(2deg)" }} />
                    <div style={{ width: 58, height: 10, backgroundColor: "#22c55e", borderRadius: 5, transform: "rotate(-1deg)" }} />
                  </div>

                  {/* Board title area */}
                  <div style={{
                    padding: "20px 32px 12px",
                    display: "flex",
                    alignItems: "center",
                    gap: 16,
                  }}>
                    <div style={{ fontSize: 18, color: "#6b7280", fontWeight: 700, letterSpacing: 2 }}>DECISIONS</div>
                    {hasTitle && (
                      <>
                        <div style={{ width: 2, height: 24, backgroundColor: "#d1d5db" }} />
                        <div style={{ fontSize: 30, color: "#1f2937", fontWeight: 700 }}>{segment.title}</div>
                      </>
                    )}
                  </div>

                  {/* Post-it notes area */}
                  <div style={{
                    position: "absolute",
                    top: 70,
                    left: 24,
                    right: 24,
                    bottom: 30,
                    display: "flex",
                    flexWrap: "wrap",
                    justifyContent: "center",
                    alignContent: "center",
                    gap: 24,
                  }}>
                    {segment.decisions!.map((dec, i) => {
                      const delay = 10 + i * 16;
                      const opacity = interpolate(frame, [delay, delay + 12], [0, 1], {
                        extrapolateRight: "clamp",
                        extrapolateLeft: "clamp",
                      });
                      const dropY = interpolate(frame, [delay, delay + 12], [-40, 0], {
                        extrapolateRight: "clamp",
                        extrapolateLeft: "clamp",
                      });
                      const bgColor = postItColors[i % postItColors.length];
                      const rotation = postItRotations[i % postItRotations.length];
                      const noteSize = decCount <= 2 ? 320 : decCount === 3 ? 280 : 260;
                      const fontSize = decCount <= 2 ? 30 : 26;

                      return (
                        <div
                          key={i}
                          style={{
                            opacity,
                            transform: `translateY(${dropY}px) rotate(${rotation}deg)`,
                            width: noteSize,
                            minHeight: noteSize * 0.85,
                            backgroundColor: bgColor,
                            borderRadius: 4,
                            padding: "28px 24px",
                            boxShadow: "3px 3px 8px rgba(0,0,0,0.15), 0 1px 2px rgba(0,0,0,0.1)",
                            display: "flex",
                            flexDirection: "column",
                            gap: 16,
                            position: "relative",
                          }}
                        >
                          {/* Tape effect (top) */}
                          <div style={{
                            position: "absolute",
                            top: -6,
                            left: "50%",
                            transform: "translateX(-50%)",
                            width: 50,
                            height: 14,
                            backgroundColor: "rgba(255,255,255,0.5)",
                            borderRadius: 2,
                            border: "1px solid rgba(0,0,0,0.05)",
                          }} />

                          {/* Number */}
                          <div style={{
                            fontSize: 16,
                            fontWeight: 800,
                            color: "rgba(0,0,0,0.25)",
                          }}>
                            #{i + 1}
                          </div>

                          {/* Decision text */}
                          <div style={{
                            fontSize,
                            fontWeight: 600,
                            color: "#1f2937",
                            lineHeight: 1.5,
                            wordBreak: "keep-all",
                            flex: 1,
                            display: "flex",
                            alignItems: "center",
                          }}>
                            {dec}
                          </div>

                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Presenter character (right side, bottom) */}
              <div
                style={{
                  position: "absolute",
                  right: 60,
                  bottom: 200,
                  opacity: interpolate(frame, [0, 12], [0, 1], { extrapolateRight: "clamp" }),
                  transform: `scale(${spring({ frame, fps, config: { damping: 15 } })})`,
                }}
              >
                <Presenter
                  name={segment.presenter}
                  color={color}
                  isSpeaking={true}
                />
              </div>
            </>
          );
        })()
      ) : (
        /* ===== Layout WITHOUT decisions: centered character ===== */
        <>
          {/* Topic title (centered top) */}
          {hasTitle && (
            <div
              style={{
                position: "absolute",
                top: 60,
                left: 0,
                right: 0,
                textAlign: "center",
                opacity: interpolate(frame, [0, 15], [0, 1], { extrapolateRight: "clamp" }),
              }}
            >
              <div
                style={{
                  fontSize: 14,
                  color: "#a78bfa",
                  fontWeight: 600,
                  letterSpacing: 2,
                  marginBottom: 8,
                }}
              >
                AGENDA
              </div>
              <div style={{ fontSize: 32, color: "white", fontWeight: 700 }}>
                {segment.title}
              </div>
            </div>
          )}

          {/* Presenter character (center, larger) */}
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: "45%",
              transform: `translate(-50%, -50%) scale(${spring({ frame, fps, config: { damping: 15 } })})`,
              opacity: interpolate(frame, [0, 12], [0, 1], { extrapolateRight: "clamp" }),
            }}
          >
            <Presenter
              name={segment.presenter}
              color={color}
              isSpeaking={true}
              size={1.2}
            />
          </div>

          {/* Corner accents */}
          <div style={{ position: "absolute", top: 30, left: 30, width: 40, height: 40, borderTop: `2px solid ${color}30`, borderLeft: `2px solid ${color}30`, borderRadius: "4px 0 0 0" }} />
          <div style={{ position: "absolute", top: 30, right: 30, width: 40, height: 40, borderTop: `2px solid ${color}30`, borderRight: `2px solid ${color}30`, borderRadius: "0 4px 0 0" }} />
        </>
      )}

      {/* Subtitle bar */}
      <div
        style={{
          position: "absolute",
          bottom: 50,
          left: 80,
          right: 80,
          zIndex: 100,
        }}
      >
        <div
          style={{
            padding: "14px 28px",
            backgroundColor: "rgba(0, 0, 0, 0.72)",
            border: "1px solid rgba(255,255,255,0.06)",
            borderRadius: 14,
            backdropFilter: "blur(12px)",
          }}
        >
          <div
            style={{
              fontSize: 24,
              fontWeight: 700,
              color,
              marginBottom: 8,
            }}
          >
            {segment.presenter}
          </div>
          <div
            style={{
              fontSize: 32,
              color: "#f1f5f9",
              lineHeight: 1.6,
              wordBreak: "keep-all",
            }}
          >
            {segment.narration.slice(0, typedChars)}
            {isTyping && (
              <span style={{ opacity: Math.sin(frame * 0.4) > 0 ? 1 : 0, color }}>|</span>
            )}
          </div>
        </div>
      </div>

      {/* Audio */}
      {segment.audioFile && (
        <Audio src={staticFile(`audio/${segment.audioFile}`)} />
      )}
    </AbsoluteFill>
  );
};
