import React from "react";
import { LockIcon } from "../icons";

const variantBg = {
  medal:  "linear-gradient(150deg, #fff8e1, #ffe082)",
  streak: "linear-gradient(150deg, #fce4ec, #f8bbd0)",
  lp:     "linear-gradient(150deg, #e3f2fd, #bbdefb)",
  green:  "linear-gradient(150deg, #e8f5e9, #c8e6c9)",
  purple: "linear-gradient(150deg, #f3e5f5, #e1bee7)",
  orange: "linear-gradient(150deg, #fff3e0, #ffe0b2)",
  blue:   "linear-gradient(150deg, #e0f2f1, #b2dfdb)",
};

const variantColor = {
  medal: "#f57c00", streak: "#c2185b", lp: "#1976d2",
  green: "#388e3c", purple: "#7b1fa2", orange: "#e64a19", blue: "#00796b",
};

const lockedVariantBg = {
  medal:  "linear-gradient(150deg, rgba(245,124,0,0.1), rgba(245,124,0,0.05))",
  streak: "linear-gradient(150deg, rgba(194,24,91,0.1), rgba(194,24,91,0.05))",
  lp:     "linear-gradient(150deg, rgba(25,118,210,0.1), rgba(25,118,210,0.05))",
  green:  "linear-gradient(150deg, rgba(56,142,60,0.1), rgba(56,142,60,0.05))",
  purple: "linear-gradient(150deg, rgba(123,31,162,0.1), rgba(123,31,162,0.05))",
  orange: "linear-gradient(150deg, rgba(230,74,25,0.1), rgba(230,74,25,0.05))",
  blue:   "linear-gradient(150deg, rgba(0,121,107,0.1), rgba(0,121,107,0.05))",
};

const AchievementCard = ({
  title,
  description,
  variant,
  unlocked = false,
  emoji,
}) => {
  const bg = unlocked
    ? (variantBg[variant] || "linear-gradient(150deg, rgba(255,255,255,0.95), #ffffff)")
    : (lockedVariantBg[variant] || "linear-gradient(150deg, rgba(9,19,31,0.05), rgba(9,19,31,0.03))");
  const color = unlocked && variant ? variantColor[variant] : undefined;

  return (
    <article
      className="relative p-[18px_16px] rounded-[20px] border-none flex flex-col gap-2.5 min-h-[140px] overflow-hidden max-[640px]:p-[14px_12px] max-[640px]:rounded-2xl max-[640px]:min-h-[120px] max-[640px]:gap-2"
      style={{ background: bg, ...(color ? { color } : {}), ...(unlocked ? {} : { opacity: 0.65 }) }}
    >
      <div className="absolute top-[-40px] right-[-40px] w-[120px] h-[120px] rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.3),transparent_70%)] pointer-events-none" aria-hidden="true" />
      {!unlocked && (
        <div className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-[rgba(9,19,31,0.12)] backdrop-blur-[8px] flex items-center justify-center text-[var(--muted)] z-[2] [box-shadow:0_2px_8px_rgba(9,19,31,0.1)] [&>svg]:w-3.5 [&>svg]:h-3.5 [&>svg]:block [&>svg]:shrink-0 max-[640px]:w-6 max-[640px]:h-6 max-[640px]:top-2 max-[640px]:right-2 max-[640px]:[&>svg]:w-3 max-[640px]:[&>svg]:h-3">
          <LockIcon />
        </div>
      )}
      <div className="flex flex-col gap-2.5 flex-1 z-[1]">
        {emoji && (
          <div
            className={`text-[28px] leading-none mb-1 [filter:drop-shadow(0_2px_4px_rgba(0,0,0,0.1))] max-[640px]:text-2xl${!unlocked ? " opacity-40 grayscale" : ""}`}
          >
            {emoji}
          </div>
        )}
        {title && <h3 className={`m-0 text-sm font-bold leading-[1.3] max-[640px]:text-[13px]${!unlocked ? " text-[var(--muted)]" : " text-[var(--text)]"}`}>{title}</h3>}
        {description && <p className={`m-0 text-xs leading-[1.4] flex-1 max-[640px]:text-[11px]${!unlocked ? " text-[var(--muted)]" : " text-[var(--muted)]"}`}>{description}</p>}
      </div>
      {unlocked && (
        <div className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-[#05c46b2a] text-[#05c46b] flex items-center justify-center text-sm font-bold z-[2] max-[640px]:w-6 max-[640px]:h-6 max-[640px]:text-xs max-[640px]:top-2 max-[640px]:right-2">✓</div>
      )}
    </article>
  );
};

export default AchievementCard;
