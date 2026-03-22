import { useCurrentFrame } from "remotion";

export const Presenter: React.FC<{
  name: string;
  color: string;
  isSpeaking: boolean;
  size?: number;
}> = ({ name, color, isSpeaking, size = 1 }) => {
  const frame = useCurrentFrame();

  const bounce = isSpeaking
    ? Math.sin(frame * 0.3) * 5
    : Math.sin(frame * 0.05) * 1;

  const mouthOpenY = isSpeaking
    ? Math.abs(Math.sin(frame * 0.5)) * 3 + 2
    : 0;

  const blinkCycle = (frame + 37) % 100;
  const isBlinking = blinkCycle >= 96 && !isSpeaking;

  return (
    <div
      style={{
        textAlign: "center",
        transform: `translateY(${bounce}px)`,
        filter: isSpeaking ? "brightness(1.15)" : "brightness(0.7)",
        position: "relative",
      }}
    >
      {/* Speaking glow */}
      {isSpeaking && (
        <div
          style={{
            position: "absolute",
            left: -25,
            top: -25,
            right: -25,
            bottom: 5,
            borderRadius: "50%",
            background: `radial-gradient(circle, ${color}35, transparent 70%)`,
            filter: "blur(18px)",
          }}
        />
      )}

      {/* Name tag */}
      <div
        style={{
          fontSize: 24,
          fontWeight: isSpeaking ? 700 : 500,
          color: isSpeaking ? color : "#64748b",
          marginBottom: 6,
          fontFamily:
            "system-ui, -apple-system, 'Apple SD Gothic Neo', sans-serif",
        }}
      >
        {name}
      </div>

      {/* Speaking sparkles */}
      {isSpeaking && (
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: 8,
            marginBottom: 4,
            height: 16,
          }}
        >
          {[0, 1, 2].map((i) => {
            const s =
              0.5 +
              Math.abs(Math.sin(((frame + i * 8) % 30) * 0.2)) * 0.5;
            return (
              <span
                key={i}
                style={{
                  display: "inline-block",
                  transform: `scale(${s}) rotate(${frame * 3 + i * 45}deg)`,
                  color,
                  fontSize: 12,
                  lineHeight: 1,
                }}
              >
                ✦
              </span>
            );
          })}
        </div>
      )}

      <svg viewBox="0 0 120 155" width={240 * size} height={310 * size}>
        {/* Body */}
        <path
          d="M 28 118 Q 28 100 60 94 Q 92 100 92 118 L 95 155 L 25 155 Z"
          fill={color}
          opacity={0.9}
        />
        <ellipse cx="52" cy="115" rx="12" ry="8" fill="white" opacity="0.08" />

        {/* Tiny neck */}
        <rect x="53" y="87" width="14" height="8" rx="5" fill="#fce4c8" />

        {/* Big head */}
        <circle cx="60" cy="52" r="38" fill="#fce4c8" />

        {/* Fluffy hair */}
        <path
          d="M 22 48 Q 20 14 60 6 Q 100 14 98 48 Q 88 26 60 20 Q 32 26 22 48"
          fill={`${color}dd`}
        />
        <ellipse cx="23" cy="50" rx="6" ry="11" fill={`${color}cc`} />
        <ellipse cx="97" cy="50" rx="6" ry="11" fill={`${color}cc`} />

        {/* Ears */}
        <circle cx="23" cy="42" r="5" fill="#fce4c8" />
        <circle cx="97" cy="42" r="5" fill="#fce4c8" />
        <circle cx="23" cy="42" r="3" fill="#f5c0b0" />
        <circle cx="97" cy="42" r="3" fill="#f5c0b0" />

        {/* Eyes */}
        {isBlinking ? (
          <>
            <path d="M 36 53 Q 44 46 52 53" stroke="#2d2d3d" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            <path d="M 68 53 Q 76 46 84 53" stroke="#2d2d3d" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          </>
        ) : (
          <>
            <ellipse cx="44" cy="53" rx={isSpeaking ? 7 : 6.5} ry={isSpeaking ? 8.5 : 8} fill="#2d2d3d" />
            <ellipse cx="76" cy="53" rx={isSpeaking ? 7 : 6.5} ry={isSpeaking ? 8.5 : 8} fill="#2d2d3d" />
            <circle cx="47" cy="49" r="3.5" fill="white" />
            <circle cx="42" cy="55" r="1.8" fill="white" opacity="0.6" />
            <circle cx="79" cy="49" r="3.5" fill="white" />
            <circle cx="74" cy="55" r="1.8" fill="white" opacity="0.6" />
          </>
        )}

        {/* Mouth */}
        {mouthOpenY > 0 ? (
          <>
            <ellipse cx="60" cy="68" rx="5" ry={mouthOpenY} fill="#2d2d3d" />
            <ellipse cx="60" cy={67 + mouthOpenY * 0.3} rx="3.5" ry={mouthOpenY * 0.4} fill="#e8756a" opacity="0.7" />
          </>
        ) : (
          <path d="M 54 66 Q 60 72 66 66" stroke="#2d2d3d" strokeWidth="2" fill="none" strokeLinecap="round" />
        )}

        {/* Blush */}
        <ellipse cx="29" cy="63" rx="9" ry="5.5" fill="#ffb4b4" opacity="0.5" />
        <ellipse cx="91" cy="63" rx="9" ry="5.5" fill="#ffb4b4" opacity="0.5" />
      </svg>
    </div>
  );
};
