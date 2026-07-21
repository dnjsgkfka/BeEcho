import React, { useCallback, useEffect, useMemo, useState } from "react";
import { StatPill, Calendar } from "../components/ui";
import { useAppData } from "../contexts/AppDataContext";
import { useAuth } from "../contexts/AuthContext";
import { getVerifiedDates } from "../services/verifications";
import { logError } from "../utils/logger";

const InsightsPage = () => {
  const { insights } = useAppData();
  const { user: authUser } = useAuth();
  const [verifiedDates, setVerifiedDates] = useState([]);
  const [isLoadingDates, setIsLoadingDates] = useState(true);
  const [datesError, setDatesError] = useState(null);

  const loadVerifiedDates = useCallback(async () => {
    if (!authUser?.id) {
      setIsLoadingDates(false);
      return;
    }

    try {
      setIsLoadingDates(true);
      setDatesError(null);
      const dates = await getVerifiedDates(authUser.id);
      setVerifiedDates(dates);
    } catch (error) {
      logError("인증 날짜 로드 오류:", error);
      setDatesError("인증 날짜를 불러오는데 실패했습니다.");
    } finally {
      setIsLoadingDates(false);
    }
  }, [authUser?.id]);

  useEffect(() => {
    loadVerifiedDates();
  }, [loadVerifiedDates]);

  useEffect(() => {
    const handleVerificationSaved = () => {
      loadVerifiedDates();
    };

    window.addEventListener("verificationSaved", handleVerificationSaved);
    return () => {
      window.removeEventListener("verificationSaved", handleVerificationSaved);
    };
  }, [loadVerifiedDates]);

  const thisMonthCount = useMemo(() => {
    const today = new Date();
    const currentMonthStart = new Date(
      today.getFullYear(),
      today.getMonth(),
      1
    );
    const currentMonthEnd = new Date(
      today.getFullYear(),
      today.getMonth() + 1,
      1
    );

    return verifiedDates.filter((dateStr) => {
      const date = new Date(dateStr);
      return date >= currentMonthStart && date < currentMonthEnd;
    }).length;
  }, [verifiedDates]);

  const { currentWeek, previousWeek, diffLabel } = useMemo(() => {
    const startOfWeek = (date) => {
      const d = new Date(date);
      d.setHours(0, 0, 0, 0);
      const day = d.getDay();
      const diff = (day + 6) % 7;
      d.setDate(d.getDate() - diff);
      return d;
    };

    const today = new Date();
    const currentWeekStart = startOfWeek(today);
    const currentWeekEnd = new Date(currentWeekStart);
    currentWeekEnd.setDate(currentWeekEnd.getDate() + 7);

    const previousWeekStart = new Date(currentWeekStart);
    previousWeekStart.setDate(previousWeekStart.getDate() - 7);
    const previousWeekEnd = new Date(currentWeekStart);

    const currentWeekCount = verifiedDates.filter((dateStr) => {
      const date = new Date(dateStr);
      return date >= currentWeekStart && date < currentWeekEnd;
    }).length;

    const previousWeekCount = verifiedDates.filter((dateStr) => {
      const date = new Date(dateStr);
      return date >= previousWeekStart && date < previousWeekEnd;
    }).length;

    const diff = currentWeekCount - previousWeekCount;
    const diffLabel =
      diff === 0
        ? "지난 주와 동일"
        : diff > 0
        ? `+${diff}회 증가`
        : `${diff}회 감소`;

    return {
      currentWeek: { label: "이번 주", count: currentWeekCount },
      previousWeek: { label: "지난 주", count: previousWeekCount },
      diffLabel,
    };
  }, [verifiedDates]);

  return (
    <div className="px-6 max-[640px]:px-2 max-[640px]:pb-4">
      <div className="grid grid-cols-2 gap-3 mb-6">
        <StatPill label="총 인증 성공" value={`${insights.summary.totalSuccess}회`} accent="streak" />
        <StatPill label="이번 달 인증" value={`${thisMonthCount}회`} accent="clean" />
        <StatPill label="최고 스트릭" value={`${insights.summary.bestStreak}일`} accent="highlight" />
        <StatPill label="누적 LP" value={`${insights.summary.lp}점`} accent="rank" />
      </div>

      <section className="mb-[30px]">
        <h3 className="m-0 mb-3 text-base font-bold text-[var(--text)]">캘린더</h3>
        {isLoadingDates ? (
          <div className="py-[60px] px-5 text-center text-[var(--muted)] text-sm flex flex-col items-center gap-4">
            <div className="w-8 h-8 border-[3px] border-[rgba(9,19,31,0.1)] border-t-[#05c46b] rounded-full animate-spin"></div>
            <p>로딩 중...</p>
          </div>
        ) : datesError ? (
          <div className="py-10 px-5 text-center text-[var(--muted)] text-sm flex flex-col items-center gap-4">
            <p>{datesError}</p>
            <button
              type="button"
              className="px-4 py-2 border-none rounded-xl bg-[rgba(9,19,31,0.06)] text-[var(--text)] text-sm font-semibold cursor-pointer min-h-[44px]"
              onClick={loadVerifiedDates}
            >
              다시 시도
            </button>
          </div>
        ) : (
          <Calendar verifiedDates={verifiedDates} />
        )}
      </section>

      <section className="mb-[30px] flex items-center justify-between [background:linear-gradient(135deg,rgba(5,196,107,0.12),rgba(3,163,88,0.08))] rounded-[18px] px-[18px] py-4">
        <div>
          <h3 className="m-0 text-[15px] font-bold text-[#028858]">{currentWeek.label}</h3>
          <p className="mt-1.5 mb-0 text-sm font-semibold text-[var(--text)]">{currentWeek.count}회 인증</p>
        </div>
        <div className="text-right text-[13px] text-[var(--muted)]">
          <span>{previousWeek.label} 대비</span>
          <strong className="block mt-1 text-sm text-[#028858]">{diffLabel}</strong>
        </div>
      </section>
    </div>
  );
};

export default InsightsPage;
