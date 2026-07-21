import React, { useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { useToast } from "../../contexts/ToastContext";
import { createGroup, leaveGroup, getGroup } from "../../services/groups";
import { logError } from "../../utils/logger";
import { getFirebaseErrorMessage } from "../../utils/errors";

const modalOverlay = "fixed inset-0 bg-[rgba(0,0,0,0.7)] backdrop-blur-[4px] flex items-center justify-center z-[1000] p-5 max-[640px]:p-[10px] animate-[fadeIn_0.2s_ease]";
const modalContent = "bg-white rounded-3xl max-[640px]:rounded-[20px] w-full max-w-[420px] max-[640px]:max-w-full [box-shadow:0_20px_60px_rgba(0,0,0,0.3)] animate-[slideUp_0.3s_ease] flex flex-col max-h-[calc(100vh-40px)] overflow-hidden";
const modalHeader = "flex items-center justify-between p-6 max-[640px]:p-5 border-b border-[rgba(9,19,31,0.1)] shrink-0";
const modalClose = "bg-transparent border-none text-2xl text-[var(--muted)] cursor-pointer p-0 w-8 h-8 flex items-center justify-center rounded-lg transition-colors duration-200 hover:bg-[rgba(9,19,31,0.05)]";
const btnBase = "flex-1 py-3.5 px-6 border-none rounded-xl text-base font-semibold cursor-pointer transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed";

const CreateGroupModal = ({ isOpen, onClose, onSuccess }) => {
  const { user } = useAuth();
  const toast = useToast();
  const [groupName, setGroupName] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState(null);
  const [createdGroupCode, setCreatedGroupCode] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!groupName.trim()) return;

    if (!user) {
      setError("로그인이 필요합니다.");
      return;
    }

    if (user.groupId) {
      const confirmLeave = window.confirm(
        "이미 다른 그룹에 속해있습니다.\n새 그룹을 만들려면 기존 그룹을 나가야 합니다.\n계속하시겠습니까?"
      );
      if (!confirmLeave) {
        return;
      }

      setIsCreating(true);
      setError(null);

      try {
        // 그룹 정보 확인
        const group = await getGroup(user.groupId);
        if (!group) {
          throw new Error("그룹 정보를 찾을 수 없습니다.");
        }

        // 그룹장인 경우 나가기 불가
        if (group.leaderId === user.id) {
          setError(
            "그룹장은 그룹을 나갈 수 없습니다. 그룹 설정에서 그룹을 삭제해주세요."
          );
          setIsCreating(false);
          return;
        }

        // 그룹 나가기
        await leaveGroup(user.groupId, user.id);
        // 그룹 나가기 성공 후 계속 진행
      } catch (error) {
        logError("그룹 나가기 오류:", error);
        setError(
          getFirebaseErrorMessage(error, "그룹 나가기에 실패했습니다. 다시 시도해주세요.")
        );
        setIsCreating(false);
        return;
      }
    }

    if (!isCreating) {
      setIsCreating(true);
    }
    setError(null);

    try {
      const result = await createGroup(
        groupName,
        user.id,
        user.name || user.username || "사용자",
        user.photoURL
      );

      setCreatedGroupCode(result.code);
      setGroupName("");

      if (onSuccess) {
        onSuccess(result);
      }
    } catch (error) {
      logError("그룹 생성 오류:", error);
      setError(getFirebaseErrorMessage(error, "그룹 생성에 실패했습니다. 다시 시도해주세요."));
    } finally {
      setIsCreating(false);
    }
  };

  if (!isOpen) return null;

  if (createdGroupCode) {
    const handleCopyCode = () => {
      navigator.clipboard.writeText(createdGroupCode);
      toast.success("그룹 코드가 복사되었습니다!");
    };

    const handleClose = () => {
      setCreatedGroupCode(null);
      onClose();
    };

    return (
      <div className={modalOverlay} onClick={handleClose}>
        <div
          className={modalContent}
          onClick={(e) => e.stopPropagation()}
        >
          <div className={modalHeader}>
            <h3 className="m-0 text-xl font-bold text-[var(--text)]">그룹이 생성되었습니다.</h3>
            <button className={modalClose} onClick={handleClose}>
              ✕
            </button>
          </div>

          <div className="p-6 max-[640px]:p-5 flex flex-col gap-6">
            <div className="flex flex-col gap-3 text-center">
              <p className="m-0 text-sm font-semibold text-[var(--muted)]">그룹 코드</p>
              <div className="flex items-center gap-3 p-4 [background:linear-gradient(135deg,#f5fff9,#ecfff5)] border-2 border-[rgba(5,196,107,0.2)] rounded-2xl justify-between">
                <span className="text-[28px] max-[640px]:text-2xl font-bold text-[#05c46b] tracking-[3px] max-[640px]:tracking-[2px] flex-1 text-center">{createdGroupCode}</span>
                <button
                  type="button"
                  className="py-2 px-4 bg-[#05c46b] text-white border-none rounded-lg text-sm font-semibold cursor-pointer transition-all duration-200 whitespace-nowrap hover:bg-[#04a85a]"
                  onClick={handleCopyCode}
                >
                  복사
                </button>
              </div>
              <p className="m-0 text-xs text-[var(--muted)] leading-snug">
                이 코드를 공유하여 멤버를 초대하세요
              </p>
            </div>

            <div className="flex gap-3 mt-2">
              <button
                type="button"
                className={`${btnBase} bg-[#05c46b] text-white hover:bg-[#04a85a]`}
                onClick={handleClose}
              >
                확인
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={modalOverlay} onClick={onClose}>
      <div className={modalContent} onClick={(e) => e.stopPropagation()}>
        <div className={modalHeader}>
          <h3 className="m-0 text-xl font-bold text-[var(--text)]">그룹 만들기</h3>
          <button className={modalClose} onClick={onClose}>
            ✕
          </button>
        </div>

        <form className="p-6 max-[640px]:p-5 flex flex-col gap-5" onSubmit={handleSubmit}>
          <div className="flex flex-col gap-2">
            <label htmlFor="group-name" className="text-sm font-semibold text-[var(--text)]">그룹 이름</label>
            <input
              id="group-name"
              type="text"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              placeholder="그룹 이름을 입력하세요"
              maxLength={20}
              required
              className="py-3.5 px-4 border-2 border-[rgba(9,19,31,0.1)] rounded-xl text-base transition-all duration-200 bg-white focus:outline-none focus:border-[#05c46b] focus:[box-shadow:0_0_0_3px_rgba(5,196,107,0.1)]"
            />
            <p className="m-0 text-xs text-[var(--muted)] leading-snug">
              멤버들이 볼 그룹 이름을 정해주세요
            </p>
            {error && <p className="m-0 text-xs text-[#ef4444] leading-snug">{error}</p>}
          </div>

          <div className="flex gap-3 mt-2">
            <button
              type="button"
              className={`${btnBase} bg-[rgba(9,19,31,0.05)] text-[var(--text)] hover:bg-[rgba(9,19,31,0.1)]`}
              onClick={onClose}
              disabled={isCreating}
            >
              취소
            </button>
            <button
              type="submit"
              className={`${btnBase} bg-[#05c46b] text-white hover:bg-[#04a85a]`}
              disabled={isCreating || !groupName.trim()}
            >
              {isCreating ? "생성 중..." : "그룹 만들기"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateGroupModal;
