import React, { useState } from "react";
import InsightsPage from "./InsightsPage";
import AchievementsPage from "./AchievementsPage";
import { STATS_SUBTABS } from "../constants/navigation";

const StatsPage = () => {
  const [activeSubtab, setActiveSubtab] = useState(STATS_SUBTABS[0].id);

  const tabBase = "py-3 px-5 border-none border-b-2 border-b-transparent bg-transparent text-[var(--muted)] text-sm font-semibold cursor-pointer -mb-px transition-all duration-200 hover:text-[var(--text)]";
  const tabActive = "text-[#05c46b] border-b-[#05c46b]";

  return (
    <section className="screen-section">
      <div className="page-heading">
        <h2>통계</h2>
        <p className="page-subtitle">나의 활동을 확인해보세요!</p>
      </div>

      {/* 서브탭 네비게이션 */}
      <div className="flex gap-2 px-6 mb-5 border-b border-[rgba(9,19,31,0.08)] max-[640px]:px-4">
        {STATS_SUBTABS.map((subtab) => (
          <button
            key={subtab.id}
            type="button"
            className={`${tabBase} ${activeSubtab === subtab.id ? tabActive : ""}`}
            onClick={() => setActiveSubtab(subtab.id)}
          >
            {subtab.label}
          </button>
        ))}
      </div>

      {/* 서브탭 컨텐츠 */}
      <div className="min-h-[400px]">
        {activeSubtab === "insights" && <InsightsPage />}
        {activeSubtab === "achievements" && <AchievementsPage />}
      </div>
    </section>
  );
};

export default StatsPage;
