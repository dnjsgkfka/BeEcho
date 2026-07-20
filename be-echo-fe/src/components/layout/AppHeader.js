import React, { useEffect, useState, useRef } from "react";
import { IconButton } from "../ui";
import { SettingsIcon } from "../icons";
import LogoIcon from "../icons/LogoIcon.svg?react";
import { useAuth } from "../../contexts/AuthContext";
import { useToast } from "../../contexts/ToastContext";
import { uploadProfileImage } from "../../services/profile";
import { logError } from "../../utils/logger";

const AppHeader = ({
  userName,
  lp,
  streak,
  photoURL,
  onUpdateName,
  onUpdatePhoto,
}) => {
  const { logout, deleteAccount, user } = useAuth();
  const toast = useToast();
  const [isSettingsOpen, setSettingsOpen] = useState(false);
  const [nameInput, setNameInput] = useState(userName || "");
  const [isUploading, setIsUploading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (isSettingsOpen) {
      setNameInput(userName || "");
    }
  }, [isSettingsOpen, userName]);

  const toggleSettings = () => {
    setSettingsOpen((prev) => !prev);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextName = nameInput.trim();
    if (!nextName) {
      return;
    }
    try {
      await onUpdateName?.({ name: nextName });
      setSettingsOpen(false);
      toast.success("닉네임이 변경되었습니다.");
    } catch (error) {
      logError("이름 수정 오류:", error);
      toast.error("이름 수정 중 오류가 발생했습니다. 다시 시도해주세요.");
    }
  };

  const handleImageSelect = () => {
    fileInputRef.current?.click();
  };

  const handleImageChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // 이미지 파일 검증
    if (!file.type.startsWith("image/")) {
      toast.error("이미지 파일만 업로드할 수 있습니다.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("이미지 크기는 5MB 이하여야 합니다.");
      return;
    }

    try {
      setIsUploading(true);
      const reader = new FileReader();

      reader.onload = async (e) => {
        try {
          const imageDataUrl = e.target.result;
          const downloadURL = await uploadProfileImage(imageDataUrl);
          await onUpdatePhoto?.({ photoURL: downloadURL });
          toast.success("프로필 사진이 변경되었습니다.");
        } catch (error) {
          logError("프로필 사진 업로드 오류:", error);
          toast.error(
            "프로필 사진 업로드 중 오류가 발생했습니다. 다시 시도해주세요."
          );
        } finally {
          setIsUploading(false);
        }
      };

      reader.onerror = () => {
        setIsUploading(false);
        toast.error("이미지 읽기 중 오류가 발생했습니다.");
      };

      reader.readAsDataURL(file);
    } catch (error) {
      logError("프로필 사진 처리 오류:", error);
      setIsUploading(false);
      toast.error("프로필 사진 처리 중 오류가 발생했습니다.");
    }
  };

  const handleDeletePhoto = async () => {
    if (!photoURL) {
      toast.info("삭제할 프로필 사진이 없습니다.");
      return;
    }

    if (!window.confirm("프로필 사진을 삭제하시겠습니까?")) {
      return;
    }

    try {
      setIsDeleting(true);
      await onUpdatePhoto?.({ photoURL: null });
      toast.success("프로필 사진이 삭제되었습니다.");
    } catch (error) {
      logError("프로필 사진 삭제 오류:", error);
      toast.error(
        "프로필 사진 삭제 중 오류가 발생했습니다. 다시 시도해주세요."
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <header className="flex flex-col gap-3.5 px-[1.625rem] pt-6 pb-[1.125rem]">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center justify-center shrink-0">
            <LogoIcon width={28} height={28} />
          </div>
          <div className="flex items-center">
            <span className="text-[18px] font-bold text-[var(--text)]">
              Be<span className="text-[#05c46b]">Echo</span>.
            </span>
          </div>
        </div>
        <div className="flex gap-3 items-center">
          <div className="flex items-center gap-2.5">
            <div
              className="w-10 h-10 rounded-full bg-[#05c46b] flex items-center justify-center text-white font-bold text-base shrink-0 overflow-hidden relative transition-opacity duration-200 hover:opacity-80"
              onClick={handleImageSelect}
              style={{ cursor: isUploading ? "wait" : "pointer" }}
              title="프로필 사진 변경"
            >
              {photoURL && !isUploading ? (
                <img src={photoURL} alt={userName || "user"} className="w-full h-full object-cover" />
              ) : (
                <span>{userName?.[0] || "U"}</span>
              )}
              {isUploading && (
                <div className="absolute inset-0 bg-black/60 flex items-center justify-center rounded-full">
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                </div>
              )}
            </div>
            <div className="flex flex-col items-end gap-0.5">
              <span className="text-[13px] font-semibold text-[var(--text)]">{userName || "user"}</span>
              <span className="text-[12px] text-[var(--muted)]">
                {lp ?? 0} LP · {streak ?? 0}일
              </span>
            </div>
          </div>
          <IconButton label="설정" onClick={toggleSettings}>
            <SettingsIcon />
          </IconButton>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          style={{ display: "none" }}
          onChange={handleImageChange}
        />
      </div>

      {/* 설정 */}
      {isSettingsOpen && (
        <div className="rounded-2xl bg-[#ffffffcc] backdrop-blur-[10px] border border-[rgba(9,19,31,0.08)] p-4">
          <form className="flex flex-col gap-3" onSubmit={handleSubmit}>
            <label className="text-xs text-[var(--muted)]" htmlFor="profile-name">닉네임 수정</label>
            <input
              id="profile-name"
              type="text"
              value={nameInput}
              onChange={(event) => setNameInput(event.target.value)}
              placeholder="닉네임을 입력하세요"
              className="h-10 rounded-xl border border-[rgba(9,19,31,0.15)] px-3 text-sm"
            />
            {photoURL && (
              <button
                type="button"
                className="w-full mt-2 border-none rounded-xl px-4 py-2.5 font-semibold cursor-pointer bg-[rgba(255,99,71,0.1)] text-[#ff5c5c] text-sm transition-all duration-200 hover:bg-[rgba(255,99,71,0.15)] disabled:opacity-60 disabled:cursor-not-allowed"
                onClick={handleDeletePhoto}
                disabled={isDeleting}
              >
                {isDeleting ? "삭제 중..." : "프로필 사진 삭제"}
              </button>
            )}
            <div className="flex justify-end gap-2">
              <button type="button" className="border-none rounded-xl px-4 py-2.5 font-semibold cursor-pointer bg-[rgba(9,19,31,0.06)] text-[var(--text)] min-h-[44px]" onClick={() => setSettingsOpen(false)}>
                취소
              </button>
              <button type="submit" className="border-none rounded-xl px-4 py-2.5 font-semibold cursor-pointer bg-[#05c46b] text-white min-h-[44px]">
                저장
              </button>
            </div>
            <button
              type="button"
              className="border-none rounded-xl px-4 py-2.5 font-semibold cursor-pointer bg-[rgba(255,99,71,0.12)] text-[#ff5c5c] min-h-[44px]"
              onClick={async () => {
                if (window.confirm("로그아웃 하시겠습니까?")) {
                  try {
                    await logout();
                    toast.success("로그아웃되었습니다.");
                  } catch (error) {
                    logError("로그아웃 오류:", error);
                    toast.error("로그아웃 중 오류가 발생했습니다.");
                  }
                }
              }}
            >
              로그아웃
            </button>
            <button
              type="button"
              className="border-none rounded-xl px-4 py-2.5 font-semibold cursor-pointer bg-[rgba(255,99,71,0.12)] text-[#ff5c5c] min-h-[44px]"
              onClick={async () => {
                if (
                  window.confirm(
                    "회원탈퇴를 하시면 모든 데이터가 삭제되고 복구할 수 없습니다.\n정말 탈퇴하시겠습니까?"
                  )
                ) {
                  if (
                    window.confirm(
                      "정말로 탈퇴하시겠습니까? 이 작업은 되돌릴 수 없습니다."
                    )
                  ) {
                    try {
                      await deleteAccount();
                      toast.success("회원탈퇴가 완료되었습니다.");
                    } catch (error) {
                      logError("회원탈퇴 오류:", error);
                      toast.error(
                        error.message ||
                          "회원탈퇴 중 오류가 발생했습니다. 다시 시도해주세요."
                      );
                    }
                  }
                }
              }}
            >
              회원탈퇴
            </button>
          </form>
        </div>
      )}
    </header>
  );
};

export default AppHeader;
