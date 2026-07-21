import React, { useMemo, useState } from "react";
import { getLocalDateString } from "../../utils/date";

const Calendar = ({ verifiedDates = [] }) => {
  const today = new Date();
  const [currentDate, setCurrentDate] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1)
  );

  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth();

  // 이번 달의 첫 날과 마지막 날 계산
  const firstDay = new Date(currentYear, currentMonth, 1);
  const lastDay = new Date(currentYear, currentMonth + 1, 0);
  const daysInMonth = lastDay.getDate();
  const startingDayOfWeek = firstDay.getDay();

  // 인증한 날짜를 YYYY-MM-DD 형식으로 변환
  const verifiedDateSet = useMemo(() => {
    return new Set(
      verifiedDates.map((date) => {
        return getLocalDateString(new Date(date));
      })
    );
  }, [verifiedDates]);

  // 날짜가 인증된 날인지 확인
  const isVerified = (day) => {
    const dateKey = getLocalDateString(
      new Date(currentYear, currentMonth, day)
    );
    return verifiedDateSet.has(dateKey);
  };

  // 오늘인지 확인
  const isToday = (day) => {
    return (
      day === today.getDate() &&
      currentMonth === today.getMonth() &&
      currentYear === today.getFullYear()
    );
  };

  const emptyDays = Array.from({ length: startingDayOfWeek }, (_, i) => i);

  // 날짜 배열 생성
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  const monthNames = [
    "1월",
    "2월",
    "3월",
    "4월",
    "5월",
    "6월",
    "7월",
    "8월",
    "9월",
    "10월",
    "11월",
    "12월",
  ];

  const weekDays = ["일", "월", "화", "수", "목", "금", "토"];

  const goToPreviousMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth - 1, 1));
  };

  const goToNextMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth + 1, 1));
  };

  const goToToday = () => {
    setCurrentDate(new Date(today.getFullYear(), today.getMonth(), 1));
  };

  const isCurrentMonth =
    currentYear === today.getFullYear() && currentMonth === today.getMonth();

  const navBtnBase = "cal-nav-btn bg-[rgba(9,19,31,0.06)] border-none rounded-lg w-7 h-7 text-[var(--text)] cursor-pointer transition-all duration-200 shrink-0 p-0 hover:bg-[rgba(9,19,31,0.12)] hover:text-[#0b6bff] disabled:opacity-25 disabled:cursor-not-allowed max-[420px]:w-[26px] max-[420px]:h-[26px]";

  return (
    <div className="[background:linear-gradient(135deg,#ffffff_0%,#f8fffc_100%)] rounded-[20px] p-6 border-2 border-[rgba(5,196,107,0.1)] transition-all duration-200 max-[420px]:p-5 max-[420px]:rounded-[18px]">
      <div className="mb-5 pb-4 border-b border-[rgba(9,19,31,0.08)] flex flex-col gap-3 max-[420px]:mb-[18px] max-[420px]:pb-3.5">
        <div className="flex items-center justify-between gap-4">
          <button type="button" className={`${navBtnBase} cal-nav-btn-prev`} onClick={goToPreviousMonth} aria-label="이전 달" />
          <h3 className="m-0 text-lg font-bold text-[var(--text)] tracking-[-0.3px] flex-1 text-center max-[420px]:text-[17px]">
            {currentYear}년 {monthNames[currentMonth]}
          </h3>
          <button type="button" className={`${navBtnBase} cal-nav-btn-next`} onClick={goToNextMonth} aria-label="다음 달" disabled={isCurrentMonth} />
        </div>
        {!isCurrentMonth && (
          <button
            type="button"
            className="[background:linear-gradient(135deg,rgba(11,107,255,0.1),rgba(9,86,204,0.08))] border border-[rgba(11,107,255,0.2)] rounded-[10px] px-4 py-1.5 text-[13px] font-semibold text-[#0b6bff] cursor-pointer transition-all duration-200 self-center min-h-[44px] hover:[background:linear-gradient(135deg,rgba(11,107,255,0.15),rgba(9,86,204,0.12))] hover:-translate-y-px"
            onClick={goToToday}
          >
            오늘로
          </button>
        )}
      </div>
      <div className="grid grid-cols-7 gap-2.5 mb-5 max-[420px]:gap-2 max-[420px]:mb-[18px]">
        {/* 요일 헤더 */}
        {weekDays.map((day) => (
          <div key={day} className="text-center text-xs font-semibold text-[var(--muted)] py-2.5 uppercase tracking-[0.5px]">{day}</div>
        ))}
        {/* 빈 칸 */}
        {emptyDays.map((_, index) => (
          <div key={`empty-${index}`} className="aspect-square bg-transparent" />
        ))}
        {/* 날짜 */}
        {days.map((day) => {
          const verified = isVerified(day);
          const todayDay = isToday(day);
          const dayClass = `aspect-square flex flex-col items-center justify-center relative cursor-pointer transition-all duration-200 rounded-[14px] max-[420px]:rounded-xl ${
            verified && todayDay
              ? "[background:linear-gradient(135deg,rgba(5,196,107,0.3),rgba(3,163,88,0.25))] border-2 border-[rgba(5,196,107,0.5)] hover:scale-[1.08] hover:[box-shadow:0_4px_12px_rgba(5,196,107,0.4)]"
              : verified
              ? "[background:linear-gradient(135deg,rgba(5,196,107,0.2),rgba(3,163,88,0.15))] border-2 border-[rgba(5,196,107,0.3)] hover:[background:linear-gradient(135deg,rgba(5,196,107,0.25),rgba(3,163,88,0.2))] hover:scale-[1.08]"
              : todayDay
              ? "[background:linear-gradient(135deg,rgba(11,107,255,0.2),rgba(9,86,204,0.15))] border-2 border-[rgba(11,107,255,0.4)] font-bold hover:scale-[1.08]"
              : "bg-[rgba(9,19,31,0.04)] hover:scale-105 hover:bg-[rgba(9,19,31,0.06)]"
          }`;
          const numClass = `text-sm font-semibold transition-colors duration-200 max-[420px]:text-[13px] ${verified ? "text-[#028858] font-bold" : todayDay ? "text-[#0b6bff]" : "text-[var(--text)]"}`;
          return (
            <div key={day} className={dayClass}>
              <span className={numClass}>{day}</span>
              {verified && <span className="absolute bottom-1 right-1 w-3 h-3 rounded-full [background:linear-gradient(135deg,#05c46b,#04b85a)] [box-shadow:0_1px_4px_rgba(5,196,107,0.4)] max-[420px]:w-2.5 max-[420px]:h-2.5 max-[420px]:bottom-0.5 max-[420px]:right-0.5" aria-label="인증 완료" />}
            </div>
          );
        })}
      </div>
      <div className="flex gap-6 justify-center pt-4 border-t border-[rgba(9,19,31,0.08)] flex-wrap max-[420px]:gap-4 max-[420px]:pt-3.5">
        <div className="flex items-center gap-2 text-xs text-[var(--muted)] font-medium">
          <div className="w-3 h-3 rounded-full shrink-0 [background:linear-gradient(135deg,#05c46b,#04b85a)] [box-shadow:0_2px_4px_rgba(5,196,107,0.3)]" />
          <span>인증 완료</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-[var(--muted)] font-medium">
          <div className="w-3 h-3 rounded-full shrink-0 [background:linear-gradient(135deg,#0b6bff,#0a5ce6)] [box-shadow:0_2px_4px_rgba(11,107,255,0.3)]" />
          <span>오늘</span>
        </div>
      </div>
    </div>
  );
};

export default Calendar;
