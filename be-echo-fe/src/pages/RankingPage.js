import React, { useState, useEffect } from "react";
import "../styles/ranking.css";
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

  return (
    <div className="ranking-page">
      {/* 탭 전환 */}
      <div className="ranking-tabs">
        <button
          className={`ranking-tab ${activeTab === "personal" ? "active" : ""}`}
          onClick={() => setActiveTab("personal")}
        >
          개인 랭킹
        </button>
        <button
          className={`ranking-tab ${activeTab === "group" ? "active" : ""}`}
          onClick={() => setActiveTab("group")}
        >
          그룹 랭킹
        </button>
      </div>

      {/* 내 순위 표시 */}
      {isLoading && !myRank ? (
        <div className="ranking-my-rank">
          <SkeletonCard />
        </div>
      ) : (
        myRank && (
          <div className="ranking-my-rank">
            <div className="ranking-my-rank-header">
              <span>
                {activeTab === "personal" ? "내 순위" : "내 그룹 순위"}
              </span>
              <strong>#{myRank.rank}</strong>
            </div>
            <div className="ranking-my-rank-content">
              <div className="ranking-item ranking-item-highlight">
                {activeTab === "personal" && (
                  <div className="ranking-avatar">
                    {myRank.photoURL ? (
                      <img src={myRank.photoURL} alt={myRank.name} />
                    ) : (
                      <span>{myRank.name?.[0] || "?"}</span>
                    )}
                  </div>
                )}
                <div className="ranking-info">
                  <div className="ranking-name">
                    {myRank.name || "이름 없음"}
                    <span className="ranking-badge">나</span>
                  </div>
                  <div className="ranking-meta">
                    {activeTab === "personal"
                      ? `${myRank.streakDays || 0}일 연속`
                      : myRank.name || "그룹 이름"}
                  </div>
                </div>
                <div className="ranking-lp">
                  {activeTab === "personal"
                    ? myRank.lp || 0
                    : myRank.totalLP || 0}{" "}
                  LP
                </div>
              </div>
            </div>
          </div>
        )
      )}

      {/* 랭킹 리스트 */}
      <div className="ranking-list">
        <div className="ranking-list-header">
          <h4>전체 랭킹</h4>
          <span className="ranking-list-count">
            총{" "}
            {activeTab === "personal"
              ? `${totalPersonalCount}명`
              : `${totalGroupCount}그룹`}
          </span>
        </div>

        {isLoading && rankings.length === 0 ? (
          <div className="ranking-items">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="ranking-item">
                <Skeleton width="40px" height="40px" borderRadius="50%" />
                <div style={{ flex: 1 }}>
                  <Skeleton width="60%" height="16px" />
                  <Skeleton
                    width="40%"
                    height="14px"
                    style={{ marginTop: "8px" }}
                  />
                </div>
                <Skeleton width="60px" height="20px" />
              </div>
            ))}
          </div>
        ) : rankings.length > 0 ? (
          <div className="ranking-items">
            {rankings.map((item, index) => (
              <div
                key={item.id || index}
                className={`ranking-item ${
                  activeTab === "personal" && item.id === user?.id
                    ? "ranking-item-me"
                    : activeTab === "group" && item.id === user?.groupId
                    ? "ranking-item-me"
                    : ""
                }`}
              >
                <div
                  className={`ranking-rank ${
                    item.rank === 1
                      ? "top-1"
                      : item.rank === 2
                      ? "top-2"
                      : item.rank === 3
                      ? "top-3"
                      : ""
                  }`}
                >
                  {item.rank === 1
                    ? "🥇"
                    : item.rank === 2
                    ? "🥈"
                    : item.rank === 3
                    ? "🥉"
                    : item.rank || index + 1}
                </div>
                {activeTab === "personal" && (
                  <div className="ranking-avatar">
                    {item.photoURL ? (
                      <img src={item.photoURL} alt={item.name} />
                    ) : (
                      <span>{item.name?.[0] || "?"}</span>
                    )}
                  </div>
                )}
                <div className="ranking-info">
                  <div className="ranking-name">
                    {item.name || "이름 없음"}
                    {(activeTab === "personal" && item.id === user?.id) ||
                    (activeTab === "group" && item.id === user?.groupId) ? (
                      <span className="ranking-badge">나</span>
                    ) : null}
                  </div>
                  <div className="ranking-meta">
                    {activeTab === "personal"
                      ? `${item.streakDays || 0}일 연속`
                      : `${item.memberCount || 0}명`}
                  </div>
                </div>
                <div className="ranking-lp">
                  {activeTab === "personal" ? item.lp || 0 : item.totalLP || 0}{" "}
                  LP
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="ranking-empty">
            <p>아직 랭킹 데이터가 없어요</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default RankingPage;
