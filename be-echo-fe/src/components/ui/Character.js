import React, { useMemo } from "react";
import {
  deriveGradeCode,
  getGradeProgress,
  getNextGradeLP,
} from "../../utils/grade";

const Character = ({ lp = 0, streakDays = 0 }) => {
  // LP에 따른 단계
  const characterStage = useMemo(() => deriveGradeCode(lp), [lp]);

  // 성장 진행도 계산
  const growthProgress = useMemo(() => getGradeProgress(lp), [lp]);

  // 다음 단계까지 필요한 LP
  const nextStageLP = useMemo(() => getNextGradeLP(lp), [lp]);

  const stageInfo = {
    bronze: {
      emoji: "🌱",
      name: "브론즈 등급",
      description: "환경 보호의 첫 걸음을 시작했어요!",
      color: "#cd7f32",
    },
    silver: {
      emoji: "🌿",
      name: "실버 등급",
      description: "꾸준한 노력으로 환경을 지키고 있어요!",
      color: "#c0c0c0",
    },
    gold: {
      emoji: "🌳",
      name: "골드 등급",
      description: "환경 보호의 중추 역할을 하고 있어요!",
      color: "#ffd700",
    },
    platinum: {
      emoji: "🌺",
      name: "플래티넘 등급",
      description: "환경 보호의 전문가가 되었어요!",
      color: "#e5e4e2",
    },
    diamond: {
      emoji: "🌍",
      name: "다이아몬드 등급",
      description: "지구를 지키는 리더가 되었어요!",
      color: "#b9f2ff",
    },
    master: {
      emoji: "👑",
      name: "에코 마스터",
      description: "환경 보호의 최고 달인! 당신은 진정한 에코 히어로예요!",
      color: "#05c46b",
    },
  };

  const currentInfo = stageInfo[characterStage];

  const stageSize = { bronze: "70px", silver: "80px", gold: "90px", platinum: "100px", diamond: "110px", master: "120px" };

  return (
    <div className="flex flex-col items-center bg-transparent relative">
      <div className="relative flex items-center justify-center my-2 mb-5">
        <div
          className="leading-none transition-transform duration-300 animate-[float_3s_ease-in-out_infinite]"
          style={{ fontSize: stageSize[characterStage] }}
        >
          {currentInfo.emoji}
        </div>
      </div>
      <div className="text-center flex-1 min-w-0 w-full">
        <h3 className="m-0 mb-2 text-[22px] font-bold text-[var(--text)] tracking-[-0.3px]">{currentInfo.name}</h3>
        <p className="m-0 mb-5 text-sm text-[var(--muted)] leading-[1.5]">{currentInfo.description}</p>
        {nextStageLP && (
          <div className="w-full">
            <div className="text-[13px] text-[var(--muted)] mb-2.5 text-center font-medium">
              다음 단계까지 {nextStageLP - lp} LP
            </div>
            <div className="w-full h-2 bg-[rgba(9,19,31,0.08)] rounded-[10px] overflow-hidden">
              <div
                className="h-full rounded-[10px] transition-[width] duration-500 ease-out"
                style={{ width: `${growthProgress}%`, backgroundColor: currentInfo.color }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Character;
