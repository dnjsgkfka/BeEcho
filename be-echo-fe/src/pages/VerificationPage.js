import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { CameraIcon, InfoIcon } from "../components/icons";
import { useAppData } from "../contexts/AppDataContext";
import { useAuth } from "../contexts/AuthContext";
import useTumblerVerification from "../hooks/useTumblerVerification";
import { log, logError, logWarn } from "../utils/logger";
import { getFirebaseErrorMessage } from "../utils/errors";
import {
  uploadVerificationImage,
  saveVerification,
  checkTodayVerification,
  getRecentVerifications,
} from "../services/verifications";

const readFileAsDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

const accentBg = {
  primary: "linear-gradient(135deg,#ecfff5,#d7ffe7)",
  sunny: "linear-gradient(135deg,#fff8e6,#ffeed1)",
  clean: "linear-gradient(135deg,#f4f8ff,#e6f0ff)",
  warning: "linear-gradient(135deg,#fff2f2,#ffe0e0)",
};

const RecentVerificationItem = ({ entry }) => {
  const [imageError, setImageError] = useState(false);

  return (
    <div className="relative rounded-xl overflow-hidden aspect-square bg-[#f5f5f5] [box-shadow:0_4px_12px_rgba(9,19,31,0.08)] transition-[transform,box-shadow] duration-200">
      {imageError ? (
        <div className="w-full h-full flex items-center justify-center [background:linear-gradient(135deg,rgba(9,19,31,0.08),rgba(9,19,31,0.04))] text-[32px]">
          <span>📷</span>
        </div>
      ) : (
        <img
          src={entry.imageUrl || entry.imageDataUrl}
          alt={`인증 ${new Date(entry.timestamp).toLocaleDateString("ko-KR")}`}
          className="w-full h-full object-cover block"
          onError={() => setImageError(true)}
        />
      )}
      <div className="absolute bottom-0 left-0 right-0 [background:linear-gradient(to_top,rgba(0,0,0,0.7),transparent)] p-2 text-white">
        <p className="m-0 text-[11px] font-semibold leading-snug">
          {new Date(entry.timestamp).toLocaleDateString("ko-KR", {
            month: "short",
            day: "numeric",
          })}
        </p>
        {entry.confidence && (
          <p className="mt-0.5 mb-0 text-[10px] opacity-90">
            {Math.round(entry.confidence * 100)}%
          </p>
        )}
      </div>
    </div>
  );
};

const CERT_GUIDE = [
  {
    title: "텀블러가 잘 보이고 있나요?",
    detail: "텀블러가 잘 보이도록 촬영해주세요.",
    accent: "primary",
    icon: "📸",
  },
  {
    title: "밝은 곳에서 촬영해주세요.",
    detail: "주변이 너무 어둡거나 밝으면 인식률이 떨어질 수 있어요.",
    accent: "sunny",
    icon: "☀️",
  },
  {
    title: "일회용 컵은 치워주세요!",
    detail: "텀블러 주변에 일회용 컵이 있으면 텀블러 인식이 어려울 수 있어요.",
    accent: "clean",
    icon: "🗑️",
  },
  {
    title: "연속 촬영은 불가능해요.",
    detail: "텀블러 인증은 하루 한 번만 가능해요.",
    accent: "warning",
    icon: "⏰",
  },
];

const VerificationPage = () => {
  const { home, actions, history } = useAppData();
  const { user: authUser, refreshUser } = useAuth();
  const fileInputRef = useRef(null);
  const pendingImageRef = useRef(null);
  const [pendingImage, setPendingImage] = useState(null);
  const [overrideMessage, setOverrideMessage] = useState(null);
  const [isCertInfoOpen, setCertInfoOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [successImageDataUrl, setSuccessImageDataUrl] = useState(null);
  const [verificationError, setVerificationError] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [recentVerifications, setRecentVerifications] = useState([]);
  const [isLoadingRecent, setIsLoadingRecent] = useState(true);
  const [recentError, setRecentError] = useState(null);

  const loadRecentVerifications = useCallback(async () => {
    if (!authUser?.id) {
      setIsLoadingRecent(false);
      return;
    }

    try {
      setIsLoadingRecent(true);
      setRecentError(null);
      const verifications = await getRecentVerifications(authUser.id, 6);
      setRecentVerifications(verifications);
    } catch (error) {
      logError("최근 인증 로드 오류:", error);
      setRecentError("최근 인증을 불러오는데 실패했습니다.");
    } finally {
      setIsLoadingRecent(false);
    }
  }, [authUser?.id]);

  useEffect(() => {
    loadRecentVerifications();
  }, [loadRecentVerifications]);

  const timeUntilNextVerification = useMemo(() => {
    if (home.canVerify) return null;

    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);

    const diff = tomorrow.getTime() - now.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    return { hours, minutes };
  }, [home.canVerify]);

  const handleVerificationSuccess = useCallback(
    async (result) => {
      const imageToSave = pendingImageRef.current;

      if (!authUser?.id) {
        setVerificationError("로그인이 필요합니다.");
        return;
      }

      const meta = actions.logVerification({
        ...result,
        imageDataUrl: imageToSave,
      });

      if (meta?.alreadyCompleted) {
        setOverrideMessage(
          "오늘 인증은 이미 완료되었어요. 내일 다시 시도해주세요."
        );
        setPendingImage(null);
        pendingImageRef.current = null;
        setIsShareModalOpen(false);
        setVerificationError(null);
        return;
      }

      if (result?.success) {
        setOverrideMessage(null);
        setVerificationError(null);
        setIsSaving(true);

        try {
          if (!imageToSave) {
            throw new Error("이미지 데이터가 없습니다.");
          }

          const alreadyVerified = await checkTodayVerification();
          if (alreadyVerified) {
            setOverrideMessage(
              "오늘 인증은 이미 완료되었어요. 내일 다시 시도해주세요."
            );
            setPendingImage(null);
            pendingImageRef.current = null;
            setIsShareModalOpen(false);
            setIsSaving(false);
            return;
          }

          const imageUrl = await uploadVerificationImage(imageToSave);

          await saveVerification({
            groupId: authUser.groupId || null,
            imageUrl,
            success: true,
            confidence: result.confidence || null,
          });

          await refreshUser();
          setSuccessImageDataUrl(imageToSave);

          const verifications = await getRecentVerifications(6);
          setRecentVerifications(verifications);

          window.dispatchEvent(new CustomEvent("verificationSaved"));
        } catch (error) {
          logError("인증 저장 오류:", error);
          setVerificationError(
            getFirebaseErrorMessage(error, "인증 저장 중 오류가 발생했습니다.")
          );
          setSuccessImageDataUrl(null);
        } finally {
          setIsSaving(false);
        }
      } else {
        setOverrideMessage(null);
        setVerificationError(result?.message || "인증에 실패했어요.");
        setSuccessImageDataUrl(null);
      }
    },
    [actions, authUser]
  );

  const handleVerificationError = useCallback(
    (error) => {
      const errorMessage = error?.message ?? "인증에 실패했어요.";
      if (pendingImageRef.current) {
        actions.logVerification({
          success: false,
          message: errorMessage,
          imageDataUrl: pendingImageRef.current,
        });
      }
      setVerificationError(errorMessage);
      setSuccessImageDataUrl(null);
      // 팝업은 열어두고 실패 메시지 표시
    },
    [actions]
  );

  const { status, message, verifyImage, reset } = useTumblerVerification({
    onSuccess: handleVerificationSuccess,
    onError: handleVerificationError,
  });

  const certificationMessage = useMemo(() => {
    if (overrideMessage) return overrideMessage;
    if (message) return message;
    return home.certificationMessage;
  }, [overrideMessage, message, home.certificationMessage]);

  const handleUploadRequest = () => {
    if (!home.canVerify) {
      setOverrideMessage(
        "오늘 인증은 이미 완료되었어요. 내일 다시 도전해주세요."
      );
      return;
    }

    setOverrideMessage(null);
    setVerificationError(null);
    reset();
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event) => {
    const [file] = event.target.files || [];
    if (file) {
      try {
        const dataUrl = await readFileAsDataUrl(file);
        setPendingImage(dataUrl);
        pendingImageRef.current = dataUrl;
        // 사진을 찍는 순간 팝업 표시
        setIsShareModalOpen(true);
      } catch (readError) {
        logWarn("이미지를 불러오는 중 문제가 발생했어요.", readError);
        setPendingImage(null);
        pendingImageRef.current = null;
      }

      verifyImage(file).catch(() => {});
    }
    event.target.value = "";
  };

  return (
    <section className="screen-section verification">
      <div className="page-heading">
        <h2>텀블러 인증</h2>
        <p className="date">{home.dateLabel}</p>
      </div>

      {/* 인증 섹션 */}
      <div className="mb-6">
        {/* 오늘의 인증 */}
        <div className="py-[15px] max-[520px]:py-5 flex flex-col gap-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <h3 className="m-0 text-lg font-bold text-[var(--text)]">오늘의 인증</h3>
                <div
                  className={`py-1.5 px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 ${
                    home.canVerify
                      ? "bg-[rgba(5,196,107,0.15)] text-[#05c46b]"
                      : "bg-[rgba(255,127,80,0.15)] text-[#ff7f50]"
                  }`}
                >
                  {home.canVerify ? "인증 가능" : "완료됨"}
                </div>
                <button
                  type="button"
                  className="w-8 h-8 rounded-xl border-none bg-[rgba(5,196,107,0.12)] inline-flex items-center justify-center cursor-pointer text-[#05c46b] shrink-0 [&>svg]:w-[18px] [&>svg]:h-[18px] [&>svg]:block [&>svg]:shrink-0"
                  onClick={() => setCertInfoOpen(true)}
                >
                  <InfoIcon />
                </button>
              </div>
              <p className="m-0 mb-1.5 text-sm text-[var(--muted)] leading-relaxed">
                {certificationMessage}
              </p>
              {timeUntilNextVerification && (
                <p className="m-0 text-xs text-[#ff7f50] font-medium">
                  다음 인증까지 약 {timeUntilNextVerification.hours}시간{" "}
                  {timeUntilNextVerification.minutes}분 남았어요
                </p>
              )}
            </div>
          </div>
          <button
            className="w-full h-12 max-[520px]:h-11 rounded-2xl border-none bg-[rgba(5,196,107,0.15)] text-[#05c46b] px-6 flex items-center justify-center gap-2 cursor-pointer font-bold text-[15px] max-[520px]:text-sm disabled:opacity-60 disabled:cursor-not-allowed [&>svg]:w-5 [&>svg]:h-5 [&>svg]:block [&>svg]:shrink-0"
            type="button"
            onClick={handleUploadRequest}
            disabled={status === "loading" || !home.canVerify}
          >
            <CameraIcon />
            {status === "loading" ? "인증 중..." : "텀블러 인증하기"}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            style={{ display: "none" }}
            onChange={handleFileChange}
          />
        </div>
      </div>

      {/* 최근 인증 내역 */}
      <section className="mb-6">
        <div className="mb-4">
          <h3 className="m-0 mb-1.5 text-lg font-bold text-[var(--text)]">최근 인증 내역</h3>
          <p className="m-0 text-[13px] text-[var(--muted)]">지금까지 성공한 인증 사진들을 확인해보세요</p>
        </div>
        {isLoadingRecent ? (
          <div className="py-[60px] px-5 text-center text-[var(--muted)] text-sm flex flex-col items-center gap-4">
            <div className="w-8 h-8 border-[3px] border-[rgba(9,19,31,0.1)] border-t-[#05c46b] rounded-full animate-spin"></div>
            <p>로딩 중...</p>
          </div>
        ) : recentError ? (
          <div className="py-10 px-5 text-center text-[var(--muted)] text-sm flex flex-col items-center gap-4">
            <p>{recentError}</p>
            <button
              type="button"
              className="[background:linear-gradient(135deg,#05c46b,#04b85a)] border-none rounded-[10px] py-2.5 px-5 text-sm font-semibold text-white cursor-pointer transition-all duration-200 hover:-translate-y-px hover:[box-shadow:0_4px_12px_rgba(5,196,107,0.3)]"
              onClick={loadRecentVerifications}
            >
              다시 시도
            </button>
          </div>
        ) : recentVerifications.length > 0 ? (
          <div className="grid [grid-template-columns:repeat(auto-fill,minmax(100px,1fr))] max-[520px]:[grid-template-columns:repeat(auto-fill,minmax(80px,1fr))] gap-3 max-[520px]:gap-2.5">
            {recentVerifications.map((entry) => (
              <RecentVerificationItem key={entry.id} entry={entry} />
            ))}
          </div>
        ) : (
          <div className="py-10 px-5 text-center text-[var(--muted)] text-sm">
            <p>아직 인증 내역이 없어요. 첫 인증을 시작해보세요!</p>
          </div>
        )}
      </section>

      {/* 인증 처리 팝업 */}
      {isShareModalOpen && pendingImage && (
        <div
          className="fixed inset-0 bg-[rgba(0,0,0,0.6)] flex items-center justify-center p-6 max-[520px]:p-4 z-[1000] backdrop-blur-[4px]"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-[min(420px,100%)] [background:linear-gradient(145deg,#ffffff,#f5f9ff)] rounded-3xl p-6 max-[520px]:p-5 flex flex-col gap-5 max-[520px]:gap-4 [box-shadow:0_20px_48px_rgba(9,19,31,0.3)] max-h-[90vh] overflow-y-auto">
            {status === "loading" || isSaving ? (
              <>
                <div className="flex items-center justify-between gap-4">
                  <h3 className="m-0 text-xl max-[520px]:text-lg font-bold text-[var(--text)]">
                    {status === "loading" ? "인증 처리 중..." : "저장 중..."}
                  </h3>
                </div>
                <div className="flex flex-col gap-4 min-h-0 p-0">
                  <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden bg-[#f5f5f5] [box-shadow:0_8px_24px_rgba(9,19,31,0.12)]">
                    <img
                      src={pendingImage}
                      alt="인증 처리 중인 이미지"
                      className="w-full h-full object-cover object-center block"
                    />
                    <div className="absolute inset-0 bg-[rgba(0,0,0,0.6)] flex items-center justify-center rounded-2xl backdrop-blur-[2px]">
                      <div className="w-12 max-[520px]:w-10 h-12 max-[520px]:h-10 border-4 max-[520px]:border-[3px] border-[rgba(255,255,255,0.3)] border-t-white rounded-full animate-spin"></div>
                    </div>
                  </div>
                </div>
              </>
            ) : verificationError ? (
              <>
                <div className="flex items-center justify-between gap-4">
                  <h3 className="m-0 text-xl max-[520px]:text-lg font-bold text-[var(--text)]">인증 실패</h3>
                  <button
                    type="button"
                    className="w-8 h-8 border-none bg-[rgba(9,19,31,0.08)] rounded-lg flex items-center justify-center cursor-pointer text-lg text-[var(--text)] shrink-0 transition-[background] duration-200 hover:bg-[rgba(9,19,31,0.12)]"
                    onClick={() => {
                      setIsShareModalOpen(false);
                      setVerificationError(null);
                      setPendingImage(null);
                      pendingImageRef.current = null;
                    }}
                  >
                    ✕
                  </button>
                </div>
                <div className="flex flex-col gap-4 min-h-0 p-0">
                  <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden bg-[#f5f5f5] [box-shadow:0_8px_24px_rgba(9,19,31,0.12)]">
                    <img
                      src={pendingImage}
                      alt="인증 실패 사진"
                      className="w-full h-full object-cover object-center block"
                    />
                  </div>
                  <p className="m-0 py-3.5 px-[18px] max-[520px]:py-3 max-[520px]:px-4 [background:linear-gradient(135deg,rgba(255,77,77,0.1),rgba(255,77,77,0.05))] rounded-xl text-[#ff4d4d] text-sm max-[520px]:text-[13px] font-semibold text-center leading-relaxed border border-[rgba(255,77,77,0.2)]">
                    {verificationError}
                  </p>
                </div>
              </>
            ) : successImageDataUrl ? (
              <>
                <div className="flex items-center justify-between gap-4">
                  <h3 className="m-0 text-xl max-[520px]:text-lg font-bold text-[var(--text)]">인증 완료! 🎉</h3>
                  <button
                    type="button"
                    className="w-8 h-8 border-none bg-[rgba(9,19,31,0.08)] rounded-lg flex items-center justify-center cursor-pointer text-lg text-[var(--text)] shrink-0 transition-[background] duration-200 hover:bg-[rgba(9,19,31,0.12)]"
                    onClick={() => {
                      setIsShareModalOpen(false);
                      setSuccessImageDataUrl(null);
                      setPendingImage(null);
                      pendingImageRef.current = null;
                      setVerificationError(null);
                    }}
                  >
                    ✕
                  </button>
                </div>
                <div className="flex flex-col gap-4 min-h-0 p-0">
                  <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden bg-[#f5f5f5] [box-shadow:0_8px_24px_rgba(9,19,31,0.12)]">
                    <img
                      src={successImageDataUrl}
                      alt="인증 완료 사진"
                      className="w-full h-full object-cover object-center block"
                    />
                  </div>
                </div>
              </>
            ) : null}
          </div>
        </div>
      )}

      {/* 인증 주의사항 모달 */}
      {isCertInfoOpen && (
        <div className="fixed inset-0 bg-[rgba(0,0,0,0.35)] flex items-center justify-center p-6 max-[520px]:p-5 z-[999]" role="dialog" aria-modal="true">
          <div className="w-[min(520px,100%)] [background:linear-gradient(145deg,#ffffff,#f5f9ff)] rounded-3xl p-6 max-[520px]:p-5 px-[26px] max-[520px]:px-5 flex flex-col gap-[18px] [box-shadow:0_20px_48px_rgba(9,19,31,0.15)]">
            <header className="flex items-start justify-between gap-[18px]">
              <div>
                <h3 className="m-0 text-lg font-bold">인증 주의사항</h3>
                <p className="mt-1.5 mb-0 text-[13px] text-[var(--muted)]">
                  텀블러 인식이 어렵다면, 주의사항에 따라 다시 시도해보세요!
                </p>
              </div>
              <button
                type="button"
                className="border-none bg-[rgba(9,19,31,0.08)] rounded-[14px] py-2 px-3.5 max-[520px]:px-3 cursor-pointer font-semibold whitespace-nowrap shrink-0 max-[520px]:text-[13px]"
                onClick={() => {
                  setCertInfoOpen(false);
                }}
              >
                닫기
              </button>
            </header>
            <div className="flex flex-col gap-3.5">
              <div className="grid [grid-template-columns:repeat(auto-fit,minmax(220px,1fr))] max-[520px]:grid-cols-1 gap-3.5 max-[520px]:gap-3">
                {CERT_GUIDE.map((item) => (
                  <article
                    key={item.title}
                    className="py-[18px] max-[520px]:py-3.5 px-5 max-[520px]:px-4 rounded-[18px] border-none transition-[transform,box-shadow,border-color] duration-200 flex gap-3.5"
                    style={{ background: accentBg[item.accent] }}
                  >
                    <div className="w-[46px] h-[46px] min-w-[46px] shrink-0 rounded-2xl flex items-center justify-center text-[22px] leading-none bg-[rgba(9,19,31,0.06)]">{item.icon}</div>
                    <div className="flex-1">
                      <h4 className="m-0 text-[15px] font-bold">{item.title}</h4>
                      <p className="mt-2.5 max-[520px]:mt-1.5 mb-0 text-[13px] max-[520px]:text-sm text-[var(--text)] leading-[1.45]">{item.detail}</p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default VerificationPage;
