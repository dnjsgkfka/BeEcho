import React, { useState } from "react";
import { InfoIcon } from "../components/icons";
import { StatPill, Character } from "../components/ui";
import { useAppData } from "../contexts/AppDataContext";
import { useNavigation } from "../contexts/NavigationContext";
import { deriveGradeCode, getGradeGuide } from "../utils/grade";

const HomePage = () => {
  const { home, user, fact } = useAppData();
  const { changeTab } = useNavigation();
  const [isGradeInfoOpen, setGradeInfoOpen] = useState(false);

  const gradeEmojis = {
    master: "👑",
    diamond: "🌍",
    platinum: "🌲",
    gold: "🌳",
    silver: "🌿",
    bronze: "🌱",
  };

  const gradeAccentBg = {
    master: "linear-gradient(135deg, #fff2e1, #ffe3c1)",
    diamond: "linear-gradient(135deg, #fff0f5, #ffe0ec)",
    platinum: "linear-gradient(135deg, #ecfff5, #dfffee)",
    gold: "linear-gradient(135deg, #fff9d5, #fff27f)",
    silver: "linear-gradient(135deg, #f1f5ff, #e4e9ff)",
    bronze: "linear-gradient(135deg, #fff4eb, #ffe5d6)",
  };

  return (
    <section className="screen-section">
      <div className="page-heading">
        <p className="date">{home.dateLabel}</p>
        <h2>{user.name}님, 환영합니다!</h2>
      </div>

      <article className="relative [background:linear-gradient(145deg,#f5fff9,#ebfff5)] rounded-[20px] text-[var(--text)] p-[2rem_1.75rem] mb-[18px] [box-shadow:0_4px_20px_rgba(5,196,107,0.08),0_1px_3px_rgba(5,196,107,0.1)]">
        <button
          type="button"
          className="absolute top-5 right-5 w-9 h-9 rounded-xl border-none bg-[rgba(255,255,255,0.7)] backdrop-blur-[10px] inline-flex items-center justify-center cursor-pointer text-[#05c46b] transition-all duration-200 [box-shadow:0_2px_8px_rgba(5,196,107,0.15)] [&>svg]:w-[18px] [&>svg]:h-[18px] [&>svg]:block [&>svg]:shrink-0 hover:bg-[rgba(255,255,255,0.9)] hover:scale-105"
          onClick={() => setGradeInfoOpen(true)}
        >
          <InfoIcon />
        </button>
        <Character lp={user.lp} streakDays={user.streakDays} />
      </article>

      <div className="bg-white rounded-[20px] p-5 flex flex-col gap-4 mb-[18px]">
        <div className="flex items-center justify-between gap-3">
          <h3 className="m-0 text-base font-bold text-[var(--text)]">오늘의 인증</h3>
          <div
            className={home.canVerify
              ? "px-3 py-1.5 rounded-xl text-xs font-semibold bg-[rgba(5,196,107,0.15)] text-[#039a53]"
              : "px-3 py-1.5 rounded-xl text-xs font-semibold bg-[rgba(9,19,31,0.08)] text-[var(--muted)]"}
          >
            {home.canVerify ? "인증 가능" : "완료됨"}
          </div>
        </div>
        <p className="m-0 text-sm text-[var(--muted)] leading-[1.5]">{home.certificationMessage}</p>
        {home.canVerify && (
          <button
            className="px-5 py-3 rounded-xl bg-[#05c46b] text-white border-none text-sm font-semibold cursor-pointer transition-all duration-200 min-h-[44px] hover:bg-[#039a53] hover:-translate-y-px active:translate-y-0"
            onClick={() => changeTab("verification")}
          >
            인증하러 가기
          </button>
        )}
      </div>

      <div className="grid grid-cols-3 gap-3 mb-[26px]">
        {home.stats.map((stat) => (
          <StatPill
            key={stat.id}
            label={stat.label}
            value={stat.value}
            accent={stat.accent}
          />
        ))}
      </div>

      {/* 등급 안내 */}
      {isGradeInfoOpen && (
        <div className="fixed inset-0 bg-[rgba(0,0,0,0.35)] flex items-center justify-center p-6 z-[999] overflow-y-auto" role="dialog" aria-modal="true">
          <div className="w-[min(400px,100%)] max-h-[calc(100vh-48px)] bg-white rounded-[20px] p-5 flex flex-col gap-4 [box-shadow:0_8px_24px_rgba(9,19,31,0.12)] overflow-hidden">
            <header className="flex items-center justify-between gap-3">
              <h3 className="m-0 text-base font-bold text-[var(--text)]">등급 안내</h3>
              <button
                type="button"
                className="border-none bg-[rgba(9,19,31,0.06)] rounded-lg px-3 py-1.5 cursor-pointer text-[13px] font-semibold text-[var(--text)] transition-colors duration-200 hover:bg-[rgba(9,19,31,0.1)]"
                onClick={() => setGradeInfoOpen(false)}
              >
                닫기
              </button>
            </header>
            <div className="flex flex-col overflow-y-auto flex-1 min-h-0">
              <div className="flex flex-col gap-2">
                {getGradeGuide().map((item) => {
                  const isActive = deriveGradeCode(user.lp) === item.accent;
                  return (
                    <article
                      key={item.label}
                      className={`px-[18px] py-4 rounded-xl border transition-all duration-200 flex items-center justify-between gap-3 ${isActive ? "border-[rgba(5,196,107,0.2)]" : "border-[rgba(9,19,31,0.08)] hover:bg-[rgba(9,19,31,0.02)]"}`}
                      style={{ background: isActive ? "rgba(5,196,107,0.06)" : gradeAccentBg[item.accent] }}
                    >
                      <div className="flex items-center gap-3.5 flex-1">
                        <div className="text-[28px] leading-none shrink-0">{gradeEmojis[item.accent]}</div>
                        <div className="flex flex-col gap-1">
                          <h4 className="m-0 text-[15px] font-semibold text-[var(--text)] tracking-[-0.2px]">{item.label}</h4>
                          <span className="text-[13px] text-[var(--muted)] font-normal">{item.range}</span>
                        </div>
                      </div>
                      {isActive && (
                        <div className="px-2.5 py-1 rounded-xl bg-[#05c46b] text-white text-xs font-semibold shrink-0">현재</div>
                      )}
                    </article>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 하단 fact */}
      {fact && (
        <div className="mt-6 mb-4 bg-[#e9f4ff] rounded-[15px] px-4 py-[15px] leading-[1.4] text-[var(--text)] text-[11px]">
          <strong className="block text-[13px] text-[#0b6bff] mb-0.5 font-semibold">{fact.title || "오늘의 환경 정보"}</strong>
          <p className="m-0 text-xs text-[var(--text)] opacity-85">{fact.description || "텀블러 인증으로 지구를 지켜요."}</p>
        </div>
      )}
    </section>
  );
};

export default HomePage;
