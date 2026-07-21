import React, { useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { useToast } from "../../contexts/ToastContext";
import { logError } from "../../utils/logger";
import { getFirebaseErrorMessage } from "../../utils/errors";

const modalOverlay = "fixed inset-0 bg-[rgba(0,0,0,0.7)] backdrop-blur-[4px] flex items-center justify-center z-[1000] p-5 max-[640px]:p-[10px] animate-[fadeIn_0.2s_ease]";
const modalContent = "bg-white rounded-3xl max-[640px]:rounded-[20px] w-full max-w-[420px] max-[640px]:max-w-full [box-shadow:0_20px_60px_rgba(0,0,0,0.3)] animate-[slideUp_0.3s_ease] flex flex-col max-h-[calc(100vh-40px)] overflow-hidden";
const modalHeader = "flex items-center justify-between p-6 max-[640px]:p-5 border-b border-[rgba(9,19,31,0.1)] shrink-0";
const modalClose = "bg-transparent border-none text-2xl text-[var(--muted)] cursor-pointer p-0 w-8 h-8 flex items-center justify-center rounded-lg transition-colors duration-200 hover:bg-[rgba(9,19,31,0.05)]";

const GroupSettingsModal = ({
  isOpen,
  onClose,
  group,
  members,
  onUpdateGroupName,
  onUpdateAnnouncement,
  onRemoveMember,
  onLeaveGroup,
  onDeleteGroup,
}) => {
  const { user } = useAuth();
  const toast = useToast();
  const [isEditingName, setIsEditingName] = useState(false);
  const [newGroupName, setNewGroupName] = useState(group?.name || "");
  const [isUpdating, setIsUpdating] = useState(false);
  const [isEditingAnnouncement, setIsEditingAnnouncement] = useState(false);
  const [newAnnouncement, setNewAnnouncement] = useState(
    group?.announcement || ""
  );
  const [isUpdatingAnnouncement, setIsUpdatingAnnouncement] = useState(false);

  const isLeader = group?.leaderId === user?.id;

  const handleUpdateName = async () => {
    if (!newGroupName.trim() || newGroupName === group.name) {
      setIsEditingName(false);
      return;
    }

    setIsUpdating(true);
    try {
      await onUpdateGroupName(newGroupName.trim());
      setIsEditingName(false);
      toast.success("그룹 이름이 변경되었습니다.");
    } catch (error) {
      logError("그룹 이름 변경 오류:", error);
      toast.error(getFirebaseErrorMessage(error, "그룹 이름 변경 중 오류가 발생했습니다."));
    } finally {
      setIsUpdating(false);
    }
  };

  const handleUpdateAnnouncement = async () => {
    setIsUpdatingAnnouncement(true);
    try {
      await onUpdateAnnouncement(newAnnouncement.trim());
      setIsEditingAnnouncement(false);
      toast.success("공지사항이 업데이트되었습니다.");
    } catch (error) {
      logError("공지사항 업데이트 오류:", error);
      toast.error(getFirebaseErrorMessage(error, "공지사항 업데이트 중 오류가 발생했습니다."));
    } finally {
      setIsUpdatingAnnouncement(false);
    }
  };

  const handleRemoveMember = async (memberId, memberName) => {
    if (
      !window.confirm(
        `${memberName}님을 그룹에서 방출하시겠습니까?\n이 작업은 되돌릴 수 없습니다.`
      )
    ) {
      return;
    }

    try {
      await onRemoveMember(memberId);
      toast.success(`${memberName}님이 그룹에서 제거되었습니다.`);
    } catch (error) {
      logError("멤버 방출 오류:", error);
      toast.error(getFirebaseErrorMessage(error, "멤버 방출 중 오류가 발생했습니다."));
    }
  };

  const handleLeaveGroup = async () => {
    if (
      !window.confirm(
        "그룹에서 나가시겠습니까?\n나가면 그룹의 모든 데이터에 접근할 수 없게 됩니다."
      )
    ) {
      return;
    }

    try {
      await onLeaveGroup();
      toast.success("그룹에서 나갔습니다.");
      onClose();
    } catch (error) {
      logError("그룹 나가기 오류:", error);
      toast.error(getFirebaseErrorMessage(error, "그룹 나가기 중 오류가 발생했습니다."));
    }
  };

  if (!isOpen) return null;

  return (
    <div className={modalOverlay} onClick={onClose}>
      <div className={modalContent} onClick={(e) => e.stopPropagation()}>
        <div className={modalHeader}>
          <h3 className="m-0 text-xl font-bold text-[var(--text)]">그룹 설정</h3>
          <button className={modalClose} onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="p-5 overflow-y-auto">
          {/* 그룹 이름 변경 (그룹장만) */}
          {isLeader && (
            <div className="mb-6">
              <h4 className="m-0 mb-3 text-base font-bold text-[var(--text)]">그룹 이름</h4>
              {isEditingName ? (
                <div className="flex flex-col gap-2">
                  <input
                    type="text"
                    value={newGroupName}
                    onChange={(e) => setNewGroupName(e.target.value)}
                    placeholder="그룹 이름을 입력하세요"
                    maxLength={20}
                    autoFocus
                    className="py-3 px-3 border border-[var(--border)] rounded-lg text-sm bg-[var(--bg)] text-[var(--text)]"
                  />
                  <div className="flex gap-2 justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        setNewGroupName(group.name);
                        setIsEditingName(false);
                      }}
                      disabled={isUpdating}
                      className="py-2 px-4 border-none rounded-md text-sm cursor-pointer bg-[var(--bg-secondary)] text-[var(--text)]"
                    >
                      취소
                    </button>
                    <button
                      type="button"
                      onClick={handleUpdateName}
                      disabled={isUpdating || !newGroupName.trim()}
                      className="py-2 px-4 border-none rounded-md text-sm cursor-pointer bg-[var(--primary)] text-white"
                    >
                      {isUpdating ? "저장 중..." : "저장"}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between p-3 bg-[var(--bg-secondary)] rounded-lg">
                  <span>{group?.name || "그룹 이름"}</span>
                  <button
                    type="button"
                    onClick={() => setIsEditingName(true)}
                    className="py-1.5 px-3 border-none rounded-md text-xs cursor-pointer bg-[var(--primary)] text-white"
                  >
                    수정
                  </button>
                </div>
              )}
            </div>
          )}

          {isLeader && (
            <div className="mb-6">
              <h4 className="m-0 mb-3 text-base font-bold text-[var(--text)]">그룹 공지사항</h4>
              {isEditingAnnouncement ? (
                <div className="flex flex-col gap-2">
                  <textarea
                    value={newAnnouncement}
                    onChange={(e) => setNewAnnouncement(e.target.value)}
                    placeholder="그룹 공지사항을 입력하세요 (최대 200자)"
                    maxLength={200}
                    rows={4}
                    style={{
                      width: "100%",
                      padding: "12px",
                      border: "1px solid var(--border)",
                      borderRadius: "8px",
                      fontSize: "14px",
                      fontFamily: "inherit",
                      resize: "vertical",
                      background: "var(--bg)",
                      color: "var(--text)",
                    }}
                  />
                  <div className="flex gap-2 justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        setNewAnnouncement(group?.announcement || "");
                        setIsEditingAnnouncement(false);
                      }}
                      disabled={isUpdatingAnnouncement}
                      className="py-2 px-4 border-none rounded-md text-sm cursor-pointer bg-[var(--bg-secondary)] text-[var(--text)]"
                    >
                      취소
                    </button>
                    <button
                      type="button"
                      onClick={handleUpdateAnnouncement}
                      disabled={isUpdatingAnnouncement}
                      className="py-2 px-4 border-none rounded-md text-sm cursor-pointer bg-[var(--primary)] text-white"
                    >
                      {isUpdatingAnnouncement ? "저장 중..." : "저장"}
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  {group?.announcement ? (
                    <div className="flex flex-col gap-2">
                      <p className="m-0 text-sm text-[var(--text)]">{group.announcement}</p>
                      <button
                        type="button"
                        onClick={() => setIsEditingAnnouncement(true)}
                        className="self-end py-1.5 px-3 border-none rounded-md text-xs cursor-pointer bg-[var(--primary)] text-white"
                      >
                        수정
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between p-3 bg-[var(--bg-secondary)] rounded-lg">
                      <p className="m-0 text-sm text-[var(--muted)]">공지사항이 없습니다.</p>
                      <button
                        type="button"
                        onClick={() => setIsEditingAnnouncement(true)}
                        className="py-1.5 px-3 border-none rounded-md text-xs cursor-pointer bg-[var(--primary)] text-white"
                      >
                        작성
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* 멤버 목록 (그룹장만 방출 가능) */}
          <div className="mb-6">
            <h4 className="m-0 mb-3 text-base font-bold text-[var(--text)]">멤버 관리</h4>
            <div className="flex flex-col gap-2">
              {members.map((member) => (
                <div key={member.id} className="flex items-center justify-between p-3 bg-[var(--bg-secondary)] rounded-lg">
                  <div className="flex items-center gap-3 flex-1">
                    <div className="w-10 h-10 rounded-full bg-[var(--primary)] flex items-center justify-center text-white font-semibold overflow-hidden">
                      {member.photoURL ? (
                        <img src={member.photoURL} alt={member.name} className="w-full h-full object-cover" />
                      ) : (
                        <span>{member.name?.[0] || "?"}</span>
                      )}
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-[var(--text)] flex items-center gap-1.5">
                        {member.name || "이름 없음"}
                        {member.id === group?.leaderId && (
                          <span className="text-[10px] py-0.5 px-1.5 bg-[var(--primary)] text-white rounded font-semibold">
                            그룹장
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-[var(--muted)] mt-0.5">
                        {member.lp || 0} LP · {member.streakDays || 0}일 연속
                      </div>
                    </div>
                  </div>
                  {isLeader &&
                    member.id !== user?.id &&
                    member.id !== group?.leaderId && (
                      <button
                        type="button"
                        onClick={() =>
                          handleRemoveMember(member.id, member.name)
                        }
                        className="py-1.5 px-3 border-none rounded-md text-xs cursor-pointer bg-[rgba(239,68,68,0.1)] text-[#ef4444]"
                      >
                        방출
                      </button>
                    )}
                </div>
              ))}
            </div>
          </div>

          {/* 그룹 나가기 / 삭제 */}
          <div>
            {isLeader ? (
              <button
                type="button"
                onClick={async () => {
                  if (
                    window.confirm(
                      "그룹을 삭제하면 모든 멤버가 그룹에서 나가게 됩니다.\n정말 삭제하시겠습니까?"
                    )
                  ) {
                    if (
                      window.confirm(
                        "정말로 그룹을 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다."
                      )
                    ) {
                      try {
                        await onDeleteGroup();
                        toast.success("그룹이 삭제되었습니다.");
                        onClose();
                      } catch (error) {
                        logError("그룹 삭제 오류:", error);
                        toast.error(getFirebaseErrorMessage(error, "그룹 삭제 중 오류가 발생했습니다."));
                      }
                    }
                  }
                }}
                className="w-full py-3 px-3 border-none rounded-lg text-sm font-semibold cursor-pointer bg-[rgba(239,68,68,0.1)] text-[#ef4444]"
              >
                그룹 삭제
              </button>
            ) : (
              <button
                type="button"
                onClick={handleLeaveGroup}
                className="w-full py-3 px-3 border-none rounded-lg text-sm font-semibold cursor-pointer bg-[rgba(239,68,68,0.1)] text-[#ef4444]"
              >
                그룹 나가기
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default GroupSettingsModal;
