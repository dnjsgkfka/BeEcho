import React from "react";
import ShareCard from "./ShareCard";
import useShareCard from "../../hooks/useShareCard";
import { useToast } from "../../contexts/ToastContext";
import { logError } from "../../utils/logger";

const ShareModal = ({ isOpen, onClose, user, insights, achievements }) => {
  const { handleShare, shareToTwitter } = useShareCard();
  const toast = useToast();
  const [isSharing, setIsSharing] = React.useState(false);

  const handleShareClick = async () => {
    setIsSharing(true);
    try {
      await handleShare();
      toast.success("이미지가 공유되었습니다.");
    } catch (error) {
      toast.error("공유 중 오류가 발생했습니다. 다시 시도해주세요.");
      logError(error);
    } finally {
      setIsSharing(false);
    }
  };

  const handleTwitterShare = () => {
    const text = `BeEcho.에서 ${user.lp} LP, ${user.streakDays}일 연속 인증 중! 텀블러 사용으로 환경 보호에 함께해요!`;
    const url = window.location.origin;
    shareToTwitter(text, url);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-[rgba(0,0,0,0.7)] backdrop-blur-[4px] flex items-center justify-center z-[1000] p-5 max-[640px]:p-[10px] overflow-y-auto animate-[fadeIn_0.2s_ease]" onClick={onClose}>
      <div className="bg-white rounded-3xl max-[640px]:rounded-[20px] w-full max-w-[420px] max-[640px]:max-w-full m-auto [box-shadow:0_20px_60px_rgba(0,0,0,0.3)] animate-[slideUp_0.3s_ease] flex flex-col max-h-[calc(100vh-40px)] max-[640px]:max-h-[calc(100vh-20px)] overflow-hidden relative self-center" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between p-6 max-[640px]:p-5 border-b border-[rgba(9,19,31,0.1)] shrink-0">
          <h3 className="m-0 text-xl font-bold text-[var(--text)]">내 활동 공유하기</h3>
          <button className="bg-transparent border-none text-2xl text-[var(--muted)] cursor-pointer p-0 w-8 h-8 flex items-center justify-center rounded-lg transition-colors duration-200 hover:bg-[rgba(9,19,31,0.05)]" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="p-6 max-[640px]:py-5 max-[640px]:px-4 flex justify-center items-start flex-auto overflow-y-auto overflow-x-hidden min-h-0 [-webkit-overflow-scrolling:touch]">
          <ShareCard
            user={user}
            insights={insights}
            achievements={achievements}
          />
        </div>

        <div className="p-6 max-[640px]:p-5 border-t border-[rgba(9,19,31,0.1)] flex flex-row gap-3 shrink-0">
          <button
            className="py-3.5 px-6 border-none rounded-xl text-base font-semibold cursor-pointer flex-1 transition-all duration-300 bg-[rgba(5,196,107,0.74)] text-white hover:bg-[#05c46b] disabled:opacity-60 disabled:cursor-not-allowed"
            onClick={handleShareClick}
            disabled={isSharing}
          >
            {isSharing ? "처리 중..." : "이미지 공유하기"}
          </button>
          <button
            className="py-3.5 px-6 border-none rounded-xl text-base font-semibold cursor-pointer flex-1 transition-all duration-300 bg-[#515151] text-white hover:bg-[#272727]"
            onClick={handleTwitterShare}
          >
            트위터(X) 공유
          </button>
        </div>
      </div>
    </div>
  );
};

export default ShareModal;
