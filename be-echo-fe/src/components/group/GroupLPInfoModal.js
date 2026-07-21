import React, { useMemo } from "react";

const modalOverlay = "fixed inset-0 bg-[rgba(0,0,0,0.7)] backdrop-blur-[4px] flex items-center justify-center z-[1000] p-5 max-[640px]:p-[10px] animate-[fadeIn_0.2s_ease]";
const modalContent = "bg-white rounded-3xl max-[640px]:rounded-[20px] w-full max-w-[420px] max-[640px]:max-w-full [box-shadow:0_20px_60px_rgba(0,0,0,0.3)] animate-[slideUp_0.3s_ease] flex flex-col max-h-[calc(100vh-40px)] overflow-hidden";
const modalHeader = "flex items-center justify-between p-6 max-[640px]:p-5 border-b border-[rgba(9,19,31,0.1)] shrink-0";
const modalClose = "bg-transparent border-none text-2xl text-[var(--muted)] cursor-pointer p-0 w-8 h-8 flex items-center justify-center rounded-lg transition-colors duration-200 hover:bg-[rgba(9,19,31,0.05)]";

const GroupLPInfoModal = ({ isOpen, onClose, members }) => {
  const totalLP = useMemo(() => {
    return members.reduce((sum, m) => sum + (m.lp || 0), 0);
  }, [members]);

  if (!isOpen) return null;

  return (
    <div className={modalOverlay} onClick={onClose}>
      <div className={modalContent} onClick={(e) => e.stopPropagation()}>
        <div className={modalHeader}>
          <h3 className="m-0 text-xl font-bold text-[var(--text)]">그룹 LP 정보</h3>
          <button className={modalClose} onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="p-5 max-h-[70vh] overflow-y-auto">
          <div className="mb-6">
            <h4 className="m-0 mb-3 text-base font-bold text-[var(--text)]">현재 그룹 LP</h4>
            <div className="flex items-baseline gap-2">
              <span className="text-[32px] font-bold text-[var(--primary)]">{totalLP}</span>
              <span className="text-base text-[var(--muted)]">LP</span>
            </div>
          </div>

          <div className="mb-6">
            <h4 className="m-0 mb-3 text-base font-bold text-[var(--text)]">LP 획득 방법</h4>
            <div className="flex flex-col gap-3">
              <div className="flex items-start gap-3 p-3 bg-[var(--bg-secondary)] rounded-lg">
                <span className="text-2xl">✅</span>
                <div>
                  <div className="text-sm font-semibold text-[var(--text)] mb-1">텀블러 인증</div>
                  <div className="text-xs text-[var(--muted)]">인증 1회당 +10 LP</div>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 bg-[var(--bg-secondary)] rounded-lg">
                <span className="text-2xl">👥</span>
                <div>
                  <div className="text-sm font-semibold text-[var(--text)] mb-1">그룹 일일 보너스</div>
                  <div className="text-xs text-[var(--muted)]">
                    모든 멤버 인증 시 +30 LP (그룹 전체)
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default GroupLPInfoModal;
