import React from "react";
import { deriveGradeCode, deriveGradeName } from "../../utils/grade";
import LogoIcon from "../icons/LogoIcon.svg?react";

const ShareCard = ({ user, insights, achievements }) => {
  const userLp = user?.lp ?? 0;
  const gradeCode = deriveGradeCode(userLp);
  const gradeName = deriveGradeName(userLp);

  const gradeThemes = {
    bronze: {
      emoji: "🌱",
      gradient:
        "linear-gradient(135deg, #8B6F47 0%, #A67C52 50%, #CD7F32 100%)",
      accent: "#CD7F32",
      light: "rgba(205, 127, 50, 0.15)",
    },
    silver: {
      emoji: "🌿",
      gradient:
        "linear-gradient(135deg, #A8A8A8 0%, #C0C0C0 50%, #D3D3D3 100%)",
      accent: "#C0C0C0",
      light: "rgba(192, 192, 192, 0.15)",
    },
    gold: {
      emoji: "🌳",
      gradient:
        "linear-gradient(135deg, #D4AF37 0%, #FFD700 50%, #FFED4E 100%)",
      accent: "#FFD700",
      light: "rgba(255, 215, 0, 0.15)",
    },
    platinum: {
      emoji: "🌺",
      gradient:
        "linear-gradient(135deg, #B8B8B8 0%, #E5E4E2 50%, #F5F5F5 100%)",
      accent: "#E5E4E2",
      light: "rgba(229, 228, 226, 0.15)",
    },
    diamond: {
      emoji: "🌍",
      gradient:
        "linear-gradient(135deg, #4A90E2 0%, #5BA3F5 50%, #6BB6FF 100%)",
      accent: "#5BA3F5",
      light: "rgba(91, 163, 245, 0.15)",
    },
    master: {
      emoji: "👑",
      gradient:
        "linear-gradient(135deg, #02B95D 0%, #05C46B 50%, #08D179 100%)",
      accent: "#05C46B",
      light: "rgba(5, 196, 107, 0.15)",
    },
  };

  const theme = gradeThemes[gradeCode] || gradeThemes.bronze;

  return (
    <div className="w-[375px] min-h-[400px] rounded-3xl relative overflow-hidden bg-white border-4 border-[rgba(0,0,0,0.06)] m-0 p-0 max-[640px]:h-[400px] max-[640px]:max-w-[calc(100vw-40px)] max-[640px]:max-h-[calc(100vw-40px)]" id="share-card">
      <div className="relative z-[2] w-full h-full flex flex-col p-6 max-[640px]:py-5 max-[640px]:px-4 text-[#09131f]">
        <div className="text-center mb-[25px] max-[640px]:mb-5 shrink-0">
          <div className="flex items-center justify-center gap-[10px] max-[640px]:gap-2 mb-3">
            <LogoIcon className="w-10 h-10 max-[640px]:w-8 max-[640px]:h-8 shrink-0 [filter:drop-shadow(0_2px_4px_rgba(0,0,0,0.1))]" width={40} height={40} />
            <span className="text-[32px] max-[640px]:text-[26px] font-black tracking-[-0.5px] max-[640px]:tracking-[-0.3px] inline-flex items-baseline">
              <span className="text-[#09131f]">Be</span>
              <span className="text-[#05c46b]">Echo</span>.
            </span>
          </div>
          <div className="text-[13px] text-[#6b7280] font-semibold tracking-[0.3px]">
            {user?.name ?? "user"}님의 텀블러 사용 리포트
          </div>
        </div>

        <div className="flex-1 flex flex-col gap-5 min-h-0 overflow-hidden">
          <div className="flex flex-col items-center justify-center py-5 px-6 max-[640px]:p-5 bg-transparent rounded-2xl border-none shrink-0">
            <div className="flex flex-col items-center gap-4 max-[640px]:gap-3 w-full">
              <div className="flex items-center justify-between gap-4 max-[640px]:gap-3 w-full">
                <div className="relative flex items-center justify-center shrink-0">
                  <div
                    className="absolute w-[60px] h-[60px] max-[640px]:w-[50px] max-[640px]:h-[50px] rounded-full blur-[12px] opacity-30 z-0"
                    style={{ backgroundColor: theme.light }}
                  />
                  <div className="text-[40px] max-[640px]:text-[32px] leading-none relative z-[1] [filter:drop-shadow(0_2px_6px_rgba(0,0,0,0.1))]">{theme.emoji}</div>
                </div>
                <div>
                  <div
                    className="py-2 px-5 max-[640px]:py-2.5 max-[640px]:px-6 rounded-[20px] text-base font-extrabold text-white tracking-[0.3px]"
                    style={{ backgroundColor: theme.accent }}
                  >
                    {gradeName}
                  </div>
                </div>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-[32px] font-black leading-none text-[#05c46b]">{user?.lp ?? 0}</span>
                  <span className="text-lg font-bold text-[#6b7280]">LP</span>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 shrink-0">
            <div className="text-center py-5 px-4 max-[640px]:py-4 max-[640px]:px-3 bg-[#05c46b16] rounded-[14px]">
              <div className="text-2xl max-[640px]:text-xl mb-2 block [filter:drop-shadow(0_1px_2px_rgba(0,0,0,0.1))]">🔥</div>
              <div className="text-[32px] max-[640px]:text-[28px] font-black mb-1.5 leading-none text-[#09131f] min-h-[38px] max-[640px]:min-h-[34px] flex items-center justify-center">
                {user?.streakDays ?? 0}
              </div>
              <div className="text-xs max-[640px]:text-[11px] text-[#6b7280] font-semibold tracking-[0.2px]">연속 인증</div>
            </div>
            <div className="text-center py-5 px-4 max-[640px]:py-4 max-[640px]:px-3 bg-[#05c46b16] rounded-[14px]">
              <div className="text-2xl max-[640px]:text-xl mb-2 block [filter:drop-shadow(0_1px_2px_rgba(0,0,0,0.1))]">✅</div>
              <div className="text-[32px] max-[640px]:text-[28px] font-black mb-1.5 leading-none text-[#09131f] min-h-[38px] max-[640px]:min-h-[34px] flex items-center justify-center">
                {insights?.summary?.totalSuccess ?? 0}
              </div>
              <div className="text-xs max-[640px]:text-[11px] text-[#6b7280] font-semibold tracking-[0.2px]">총 인증</div>
            </div>
            <div className="text-center py-5 px-4 max-[640px]:py-4 max-[640px]:px-3 bg-[#05c46b16] rounded-[14px]">
              <div className="text-2xl max-[640px]:text-xl mb-2 block [filter:drop-shadow(0_1px_2px_rgba(0,0,0,0.1))]">🏆</div>
              <div className="text-[32px] max-[640px]:text-[28px] font-black mb-1.5 leading-none text-[#09131f] min-h-[38px] max-[640px]:min-h-[34px] flex items-center justify-center">
                {achievements?.personal?.length ?? 0}
              </div>
              <div className="text-xs max-[640px]:text-[11px] text-[#6b7280] font-semibold tracking-[0.2px]">달성 업적</div>
            </div>
          </div>
        </div>

        <div className="mt-auto text-center pt-4 shrink-0">
          <div className="text-[11px] font-semibold tracking-[1.5px] inline-flex items-baseline">
            <span className="text-[#6b7280]">Be</span>
            <span className="text-[#05c46b]">Echo</span>.
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShareCard;
