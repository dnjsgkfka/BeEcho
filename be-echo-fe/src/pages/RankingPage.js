import React, { useState, useEffect } from "react";
import { useAppData } from "../contexts/AppDataContext";
import { useAuth } from "../contexts/AuthContext";
import { Skeleton, SkeletonCard } from "../components/ui";
import {
  getPersonalRankings,
  getGroupRankings,
  getTotalPersonalCount,
  getTotalGroupCount,
} from "../services/rankings";
import { logError } from "../utils/logger";

const RankingPage = () => {
  const { user: appDataUser } = useAppData();
  const { user: authUser } = useAuth();
  const user = authUser || appDataUser;
  const [activeTab, setActiveTab] = useState("personal"); // "personal" or "group"
  const [personalRankings, setPersonalRankings] = useState([]);
  const [groupRankings, setGroupRankings] = useState([]);
  const [myPersonalRank, setMyPersonalRank] = useState(null);
  const [myGroupRank, setMyGroupRank] = useState(null);
  const [totalPersonalCount, setTotalPersonalCount] = useState(0);
  const [totalGroupCount, setTotalGroupCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadRankings = async () => {
      setIsLoading(true);
      try {
        if (activeTab === "personal") {
          const [rankings, totalCount] = await Promise.all([
            getPersonalRankings(),
            getTotalPersonalCount(),
          ]);
          setPersonalRankings(rankings);
          setTotalPersonalCount(totalCount);
          if (user?.id) {
          const myRank = rankings.find((r) => r.id === user.id) || null;
          setMyPersonalRank(myRank);
          }
        } else {
          const [rankings, totalCount] = await Promise.all([
            getGroupRankings(),
            getTotalGroupCount(),
          ]);
          setGroupRankings(rankings);
          setTotalGroupCount(totalCount);
          if (user?.groupId) {
          const myGroupRank = rankings.find((r) => r.id === user.groupId) || null;
          setMyGroupRank(myGroupRank);
          }
        }
      } catch (error) {
        logError("랭킹 데이터 로드 오류:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadRankings();
  }, [activeTab, user?.id, user?.groupId]);

  const rankings = activeTab === "personal" ? personalRankings : groupRankings;
  const myRank = activeTab === "personal" ? myPersonalRank : myGroupRank;

  const tabBase = "flex-1 py-3 px-5 border-none bg-[rgba(9,19,31,0.04)] text-[var(--muted)] text-[15px] font-semibold cursor-pointer rounded-xl transition-all duration-200 min-h-[44px] hover:bg-[rgba(9,19,31,0.06)] hover:text-[var(--text)] max-[640px]:py-2.5 max-[640px]:px-4 max-[640px]:text-sm max-[640px]:rounded-[10px]";
  const tabActive = "bg-[#05c46b] text-white hover:bg-[#05c46b] hover:text-white";
  const itemBase = "flex items-center gap-3 p-3.5 rounded-xl max-[640px]:p-3 max-[640px]:gap-2.5 max-[640px]:rounded-[10px]";

  return (
    <div>
      {/* 탭 전환 */}
      <div className="flex gap-2 px-[26px] pb-5 mb-5 max-[640px]:px-0 max-[640px]:pb-4 max-[640px]:mb-4 max-[640px]:gap-1.5">
        <button className={`${tabBase} ${activeTab === "personal" ? tabActive : ""}`} onClick={() => setActiveTab("personal")}>개인 랭킹</button>
        <button className={`${tabBase} ${activeTab === "group" ? tabActive : ""}`} onClick={() => setActiveTab("group")}>그룹 랭킹</button>
      </div>

      {/* 내 순위 표시 */}
      {isLoading && !myRank ? (
        <div className="mx-[26px] mb-5 p-[18px] bg-[#ebfff5] rounded-2xl max-[640px]:mx-0 max-[640px]:mb-4 max-[640px]:p-3.5 max-[640px]:rounded-xl">
          <SkeletonCard />
        </div>
      ) : (
        myRank && (
          <div className="mx-[26px] mb-5 p-[18px] bg-[#ebfff5] rounded-2xl max-[640px]:mx-0 max-[640px]:mb-4 max-[640px]:p-3.5 max-[640px]:rounded-xl">
            <div className="flex justify-between items-center mb-3 text-[13px] text-[var(--muted)] font-semibold max-[640px]:mb-2.5">
              <span>{activeTab === "personal" ? "내 순위" : "내 그룹 순위"}</span>
              <strong className="text-[20px] font-bold text-[#05c46b] max-[640px]:text-lg">#{myRank.rank}</strong>
            </div>
            <div className={`${itemBase} bg-[#ebfff5]`}>
              {activeTab === "personal" && (
                <div className="w-12 h-12 rounded-full bg-[#05c46b] flex items-center justify-center text-white font-bold text-lg shrink-0 overflow-hidden max-[640px]:w-11 max-[640px]:h-11 max-[640px]:text-base">
                  {myRank.photoURL ? <img src={myRank.photoURL} alt={myRank.name} className="w-full h-full object-cover" /> : <span>{myRank.name?.[0] || "?"}</span>}
                </div>
              )}
              <div className="flex-1 min-w-0 overflow-hidden">
                <div className="text-[15px] font-semibold text-[var(--text)] mb-1 flex items-center gap-1.5 whitespace-nowrap overflow-hidden text-ellipsis max-[640px]:text-sm max-[640px]:mb-0.5">
                  {myRank.name || "이름 없음"}
                  <span className="px-2 py-0.5 bg-[rgba(5,196,107,0.15)] text-[#05c46b] rounded-md text-[11px] font-semibold shrink-0">나</span>
                </div>
                <div className="text-xs text-[var(--muted)] whitespace-nowrap overflow-hidden text-ellipsis max-[640px]:text-[11px]">
                  {activeTab === "personal" ? `${myRank.streakDays || 0}일 연속` : myRank.name || "그룹 이름"}
                </div>
              </div>
              <div className="text-base font-bold text-[#05c46b] shrink-0 whitespace-nowrap max-[640px]:text-sm">
                {activeTab === "personal" ? myRank.lp || 0 : myRank.totalLP || 0} LP
              </div>
            </div>
          </div>
        )
      )}

      {/* 랭킹 리스트 */}
      <div className="px-[26px] pb-5 max-[640px]:px-0 max-[640px]:pb-5">
        <div className="flex justify-between items-center mb-4 max-[640px]:mb-3">
          <h4 className="m-0 text-lg font-bold text-[var(--text)] max-[640px]:text-base">전체 랭킹</h4>
          <span className="text-[13px] text-[var(--muted)] max-[640px]:text-xs">
            총 {activeTab === "personal" ? `${totalPersonalCount}명` : `${totalGroupCount}그룹`}
          </span>
        </div>

        {isLoading && rankings.length === 0 ? (
          <div className="flex flex-col gap-2 max-[640px]:gap-1.5">
            {[...Array(5)].map((_, i) => (
              <div key={i} className={`${itemBase} bg-white`}>
                <Skeleton width="40px" height="40px" borderRadius="50%" />
                <div style={{ flex: 1 }}>
                  <Skeleton width="60%" height="16px" />
                  <Skeleton width="40%" height="14px" style={{ marginTop: "8px" }} />
                </div>
                <Skeleton width="60px" height="20px" />
              </div>
            ))}
          </div>
        ) : rankings.length > 0 ? (
          <div className="flex flex-col gap-2 max-[640px]:gap-1.5">
            {rankings.map((item, index) => {
              const isMe = (activeTab === "personal" && item.id === user?.id) || (activeTab === "group" && item.id === user?.groupId);
              const isTop = item.rank === 1 || item.rank === 2 || item.rank === 3;
              return (
                <div key={item.id || index} className={`${itemBase} ${isMe ? "bg-[rgba(5,196,107,0.06)]" : "bg-white"}`}>
                  <div className={`w-9 text-center font-bold text-[var(--text)] shrink-0 flex items-center justify-center max-[640px]:w-8 ${isTop ? "text-[20px] max-[640px]:text-lg" : "text-base max-[640px]:text-sm"}`}>
                    {item.rank === 1 ? "🥇" : item.rank === 2 ? "🥈" : item.rank === 3 ? "🥉" : item.rank || index + 1}
                  </div>
                  {activeTab === "personal" && (
                    <div className="w-12 h-12 rounded-full bg-[#05c46b] flex items-center justify-center text-white font-bold text-lg shrink-0 overflow-hidden max-[640px]:w-11 max-[640px]:h-11 max-[640px]:text-base">
                      {item.photoURL ? <img src={item.photoURL} alt={item.name} className="w-full h-full object-cover" /> : <span>{item.name?.[0] || "?"}</span>}
                    </div>
                  )}
                  <div className="flex-1 min-w-0 overflow-hidden">
                    <div className="text-[15px] font-semibold text-[var(--text)] mb-1 flex items-center gap-1.5 whitespace-nowrap overflow-hidden text-ellipsis max-[640px]:text-sm max-[640px]:mb-0.5">
                      {item.name || "이름 없음"}
                      {isMe && <span className="px-2 py-0.5 bg-[rgba(5,196,107,0.15)] text-[#05c46b] rounded-md text-[11px] font-semibold shrink-0">나</span>}
                    </div>
                    <div className="text-xs text-[var(--muted)] whitespace-nowrap overflow-hidden text-ellipsis max-[640px]:text-[11px]">
                      {activeTab === "personal" ? `${item.streakDays || 0}일 연속` : `${item.memberCount || 0}명`}
                    </div>
                  </div>
                  <div className="text-base font-bold text-[#05c46b] shrink-0 whitespace-nowrap max-[640px]:text-sm">
                    {activeTab === "personal" ? item.lp || 0 : item.totalLP || 0} LP
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-[60px] px-5 text-[var(--muted)] text-sm">
            <p>아직 랭킹 데이터가 없어요</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default RankingPage;
