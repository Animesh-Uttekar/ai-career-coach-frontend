import React, { useEffect, useState } from "react";

interface VoiceVisualizationProps {
  isActive: boolean;
  isSpeaking?: boolean;
}

export const VoiceVisualization: React.FC<VoiceVisualizationProps> = ({
  isActive,
  isSpeaking = false,
}) => {
  const [time, setTime] = useState(0);
  const timeRef = React.useRef(0);
  const startTimeRef = React.useRef<number | null>(null);

  useEffect(() => {
    if (!isActive && !isSpeaking) {
      startTimeRef.current = null;
      return;
    }

    let animationId: number;

    if (startTimeRef.current === null) {
      startTimeRef.current = Date.now() - timeRef.current * 1000;
    }

    const animate = () => {
      if (startTimeRef.current !== null) {
        const newTime = (Date.now() - startTimeRef.current) / 1000;
        timeRef.current = newTime;
        setTime(newTime);
      }
      animationId = requestAnimationFrame(animate);
    };

    animate();

    return () => cancelAnimationFrame(animationId);
  }, [isActive, isSpeaking]);

  const intensity = isSpeaking ? 1.5 : 1;
  const shouldAnimate = isActive || isSpeaking;

  return (
    <div className="relative w-56 h-56 flex items-center justify-center">
      <svg
        width="400"
        height="400"
        viewBox="0 0 400 400"
        className="absolute"
        style={{
          filter: "drop-shadow(0 10px 40px rgba(139, 92, 246, 0.4))",
        }}>
        <defs>
          <radialGradient id="blobGradient1" cx="30%" cy="30%">
            <stop offset="0%" stopColor="#E9D5FF" stopOpacity="0.9" />
            <stop offset="40%" stopColor="#C4B5FD" stopOpacity="0.8" />
            <stop offset="70%" stopColor="#A78BFA" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.5" />
          </radialGradient>

          <radialGradient id="blobGradient2" cx="60%" cy="40%">
            <stop offset="0%" stopColor="#DDD6FE" stopOpacity="0.85" />
            <stop offset="50%" stopColor="#A78BFA" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#7C3AED" stopOpacity="0.4" />
          </radialGradient>

          <radialGradient id="blobGradient3" cx="50%" cy="50%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
            <stop offset="30%" stopColor="#EDE9FE" stopOpacity="0.7" />
            <stop offset="70%" stopColor="#C4B5FD" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#A78BFA" stopOpacity="0.2" />
          </radialGradient>

          <filter id="goo">
            <feGaussianBlur
              in="SourceGraphic"
              stdDeviation="10"
              result="blur"
            />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 19 -9"
              result="goo"
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>

        <g filter="url(#goo)" style={{ transition: "all 0.3s ease-out" }}>
          <ellipse
            cx={
              200 + Math.sin(time * 0.7) * 20 * (shouldAnimate ? intensity : 0)
            }
            cy={
              200 + Math.cos(time * 0.5) * 15 * (shouldAnimate ? intensity : 0)
            }
            rx={
              120 + Math.sin(time * 0.8) * 25 * (shouldAnimate ? intensity : 0)
            }
            ry={
              130 + Math.cos(time * 0.6) * 20 * (shouldAnimate ? intensity : 0)
            }
            fill="url(#blobGradient1)"
            opacity="0.8"
            transform={`rotate(${time * (shouldAnimate ? 15 : 0)} 200 200)`}
            style={{ transition: "opacity 0.3s ease-out" }}
          />

          <ellipse
            cx={
              240 +
              Math.sin(time * 0.9 + 1) * 30 * (shouldAnimate ? intensity : 0)
            }
            cy={
              160 +
              Math.cos(time * 0.7 + 1) * 25 * (shouldAnimate ? intensity : 0)
            }
            rx={
              90 + Math.sin(time * 1.1) * 20 * (shouldAnimate ? intensity : 0)
            }
            ry={
              100 + Math.cos(time * 0.9) * 18 * (shouldAnimate ? intensity : 0)
            }
            fill="url(#blobGradient2)"
            opacity="0.75"
            transform={`rotate(${-time * (shouldAnimate ? 12 : 0)} 240 160)`}
            style={{ transition: "opacity 0.3s ease-out" }}
          />

          <ellipse
            cx={
              160 +
              Math.sin(time * 0.6 + 2) * 25 * (shouldAnimate ? intensity : 0)
            }
            cy={
              240 +
              Math.cos(time * 0.8 + 2) * 20 * (shouldAnimate ? intensity : 0)
            }
            rx={
              95 +
              Math.sin(time * 0.85 + 1) * 22 * (shouldAnimate ? intensity : 0)
            }
            ry={
              85 +
              Math.cos(time * 0.95 + 1) * 18 * (shouldAnimate ? intensity : 0)
            }
            fill="url(#blobGradient1)"
            opacity="0.7"
            transform={`rotate(${time * (shouldAnimate ? 18 : 0)} 160 240)`}
            style={{ transition: "opacity 0.3s ease-out" }}
          />

          <ellipse
            cx={
              210 +
              Math.sin(time * 0.75 + 3) * 35 * (shouldAnimate ? intensity : 0)
            }
            cy={
              260 +
              Math.cos(time * 0.65 + 3) * 30 * (shouldAnimate ? intensity : 0)
            }
            rx={
              70 +
              Math.sin(time * 1.2 + 2) * 25 * (shouldAnimate ? intensity : 0)
            }
            ry={
              110 +
              Math.cos(time * 0.7 + 2) * 20 * (shouldAnimate ? intensity : 0)
            }
            fill="url(#blobGradient2)"
            opacity="0.65"
            transform={`rotate(${
              time * (shouldAnimate ? 20 : 0) + 45
            } 210 260)`}
            style={{ transition: "opacity 0.3s ease-out" }}
          />

          <ellipse
            cx={
              200 + Math.sin(time * 1.5) * 10 * (shouldAnimate ? intensity : 0)
            }
            cy={
              200 + Math.cos(time * 1.3) * 10 * (shouldAnimate ? intensity : 0)
            }
            rx={60 + Math.sin(time * 2) * 15 * (shouldAnimate ? intensity : 0)}
            ry={
              60 + Math.cos(time * 1.8) * 15 * (shouldAnimate ? intensity : 0)
            }
            fill="url(#blobGradient3)"
            opacity="0.9"
            style={{ transition: "opacity 0.3s ease-out" }}
          />

          <ellipse
            cx={
              180 +
              Math.sin(time * 1.1 + 4) * 20 * (shouldAnimate ? intensity : 0)
            }
            cy={
              180 +
              Math.cos(time * 1.4 + 4) * 20 * (shouldAnimate ? intensity : 0)
            }
            rx={
              40 + Math.sin(time * 1.6) * 12 * (shouldAnimate ? intensity : 0)
            }
            ry={
              35 + Math.cos(time * 1.5) * 10 * (shouldAnimate ? intensity : 0)
            }
            fill="url(#blobGradient3)"
            opacity="0.6"
            transform={`rotate(${-time * (shouldAnimate ? 25 : 0)} 180 180)`}
            style={{ transition: "opacity 0.3s ease-out" }}
          />
        </g>
      </svg>

      <div
        className="absolute inset-0 rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(167, 139, 250, 0.15) 0%, transparent 70%)",
          transform: `scale(${isSpeaking ? 1.1 : 1})`,
          transition: "transform 0.3s ease-out",
        }}
      />
    </div>
  );
};
