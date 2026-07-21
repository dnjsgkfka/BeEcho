import React, { useState } from "react";
import { AchievementCard } from "../components/ui";
import ShareModal from "../components/ui/ShareModal";
import { useAppData } from "../contexts/AppDataContext";

const AchievementsPage = () => {
  const { achievements, user, insights } = useAppData();
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);

  return (
    <div className="px-6 max-[640px]:px-2 max-[640px]:pb-4">
      <div className="flex justify-between items-center w-full gap-4 mb-5 max-[640px]:flex-col max-[640px]:items-start">
        <div>
          <h3 className="m-0 text-[20px] font-bold text-[var(--text)]">업적</h3>
          <p className="page-subtitle">{achievements.progress}</p>
        </div>
        <button
          className="px-[18px] py-2.5 rounded-2xl bg-[#05c46b1a] text-[#039a53] border-none text-sm font-semibold cursor-pointer transition-all duration-200 whitespace-nowrap leading-[1.5] min-h-[44px] hover:bg-[#05c46b59] max-[640px]:w-full max-[640px]:py-2 max-[640px]:px-4 max-[640px]:text-[13px]"
          onClick={() => setIsShareModalOpen(true)}
        >
          지금까지의 환경 보호 활동을 공유해보세요!
        </button>
      </div>
      <div className="grid [grid-template-columns:repeat(auto-fill,minmax(140px,1fr))] gap-3 max-[640px]:[grid-template-columns:repeat(auto-fill,minmax(110px,1fr))] max-[640px]:gap-2.5">
        {achievements.all.map((achievement) => (
          <AchievementCard
            key={achievement.id}
            title={achievement.title}
            description={achievement.description}
            variant={achievement.variant}
            unlocked={achievement.unlocked}
            emoji={achievement.emoji}
          />
        ))}
      </div>

      <ShareModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        user={user}
        insights={insights}
        achievements={achievements}
      />
    </div>
  );
};

export default AchievementsPage;
