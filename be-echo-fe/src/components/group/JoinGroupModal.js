import React, { useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { useToast } from "../../contexts/ToastContext";
import { joinGroup } from "../../services/groups";
import { logError } from "../../utils/logger";
import { getFirebaseErrorMessage } from "../../utils/errors";

const modalOverlay = "fixed inset-0 bg-[rgba(0,0,0,0.7)] backdrop-blur-[4px] flex items-center justify-center z-[1000] p-5 max-[640px]:p-[10px] animate-[fadeIn_0.2s_ease]";
const modalContent = "bg-white rounded-3xl max-[640px]:rounded-[20px] w-full max-w-[420px] max-[640px]:max-w-full [box-shadow:0_20px_60px_rgba(0,0,0,0.3)] animate-[slideUp_0.3s_ease] flex flex-col max-h-[calc(100vh-40px)] overflow-hidden";
const modalHeader = "flex items-center justify-between p-6 max-[640px]:p-5 border-b border-[rgba(9,19,31,0.1)] shrink-0";
const modalClose = "bg-transparent border-none text-2xl text-[var(--muted)] cursor-pointer p-0 w-8 h-8 flex items-center justify-center rounded-lg transition-colors duration-200 hover:bg-[rgba(9,19,31,0.05)]";
const btnBase = "flex-1 py-3.5 px-6 border-none rounded-xl text-base font-semibold cursor-pointer transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed";

const JoinGroupModal = ({ isOpen, onClose, onSuccess }) => {
  const { user } = useAuth();
  const toast = useToast();
  const [groupCode, setGroupCode] = useState("");
  const [isJoining, setIsJoining] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!groupCode.trim() || groupCode.length !== 6) {
      setError("그룹 코드는 6자리여야 합니다");
      return;
    }

    if (!user) {
      setError("로그인이 필요합니다.");
      return;
    }

    setError(null);
    setIsJoining(true);

    try {
      const result = await joinGroup(
        groupCode,
        user.id,
        user.name || user.username || "사용자",
        user.photoURL
      );

      toast.success(`${result.groupName} 그룹에 참여했습니다!`);
      setGroupCode("");
      onClose();

      if (onSuccess) {
        onSuccess(result);
      }
    } catch (error) {
      logError("그룹 참여 오류:", error);
      setError(getFirebaseErrorMessage(error, "그룹 참여에 실패했습니다. 다시 시도해주세요."));
    } finally {
      setIsJoining(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className={modalOverlay} onClick={onClose}>
      <div className={modalContent} onClick={(e) => e.stopPropagation()}>
        <div className={modalHeader}>
          <h3 className="m-0 text-xl font-bold text-[var(--text)]">그룹 참여하기</h3>
          <button className={modalClose} onClick={onClose}>
            ✕
          </button>
        </div>

        <form className="p-6 max-[640px]:p-5 flex flex-col gap-5" onSubmit={handleSubmit}>
          <div className="flex flex-col gap-2">
            <label htmlFor="group-code" className="text-sm font-semibold text-[var(--text)]">그룹 코드</label>
            <input
              id="group-code"
              type="text"
              value={groupCode}
              onChange={(e) => {
                setGroupCode(
                  e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "")
                );
                setError(null);
              }}
              placeholder="6자리 그룹 코드 입력"
              maxLength={6}
              required
              style={{ textTransform: "uppercase", letterSpacing: "2px" }}
              className="py-3.5 px-4 border-2 border-[rgba(9,19,31,0.1)] rounded-xl text-base transition-all duration-200 bg-white focus:outline-none focus:border-[#05c46b] focus:[box-shadow:0_0_0_3px_rgba(5,196,107,0.1)]"
            />
            <p className="m-0 text-xs text-[var(--muted)] leading-snug">
              그룹장에게 받은 6자리 코드를 입력하세요
            </p>
            {error && <p className="m-0 text-xs text-[#ef4444] leading-snug">{error}</p>}
          </div>

          <div className="flex gap-3 mt-2">
            <button
              type="button"
              className={`${btnBase} bg-[rgba(9,19,31,0.05)] text-[var(--text)] hover:bg-[rgba(9,19,31,0.1)]`}
              onClick={onClose}
              disabled={isJoining}
            >
              취소
            </button>
            <button
              type="submit"
              className={`${btnBase} bg-[#05c46b] text-white hover:bg-[#04a85a]`}
              disabled={
                isJoining || !groupCode.trim() || groupCode.length !== 6
              }
            >
              {isJoining ? "참여 중..." : "그룹 참여하기"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default JoinGroupModal;
