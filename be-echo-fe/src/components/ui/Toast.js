import React, { useEffect } from "react";

const Toast = ({ message, type = "info", onClose, duration = 3000 }) => {
  useEffect(() => {
    if (duration > 0) {
      const timer = setTimeout(() => {
        onClose();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [duration, onClose]);

  const borderColors = { success: "#05c46b", error: "#ff4757", warning: "#ffa502", info: "#3742fa" };

  return (
    <div
      className="min-w-[280px] max-w-[400px] bg-white rounded-xl [box-shadow:0_4px_20px_rgba(9,19,31,0.15),0_2px_8px_rgba(9,19,31,0.1)] pointer-events-auto animate-[slideIn_0.3s_ease-out] border-l-4 max-[640px]:min-w-0 max-[640px]:max-w-full"
      style={{ borderLeftColor: borderColors[type] || borderColors.info }}
      onClick={onClose}
    >
      <div className="flex items-center justify-between px-4 py-3.5 gap-3">
        <span className="flex-1 text-sm leading-[1.4] text-[var(--text)] font-medium">{message}</span>
        <button
          className="shrink-0 w-5 h-5 border-none bg-transparent text-[var(--muted)] cursor-pointer flex items-center justify-center text-base leading-none p-0 rounded transition-all duration-200 hover:bg-[rgba(9,19,31,0.08)] hover:text-[var(--text)]"
          onClick={onClose}
        >
          ✕
        </button>
      </div>
    </div>
  );
};

export default Toast;

