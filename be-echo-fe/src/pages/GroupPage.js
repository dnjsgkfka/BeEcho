import React, { useState, useEffect, useCallback } from "react";
import "../styles/group.css";
import CreateGroupModal from "../components/group/CreateGroupModal";
import JoinGroupModal from "../components/group/JoinGroupModal";
import GroupSettingsModal from "../components/group/GroupSettingsModal";
import GroupLPInfoModal from "../components/group/GroupLPInfoModal";
import { SettingsIcon } from "../components/icons";
import { Skeleton } from "../components/ui";
import { useAppData } from "../contexts/AppDataContext";
import { useAuth } from "../contexts/AuthContext";
import {
  getGroup,
  getGroupMembers,
  deleteGroup,
  updateGroupName,
  updateAnnouncement,
  removeMember,
  leaveGroup,
} from "../services/groups";
import { api } from "../api/client";
import {
  formatTimeAgo,
  getLocalDateString,
  getTodayDateString,
} from "../utils/date";
import { logError } from "../utils/logger";

const POLL_INTERVAL = 30000; // 30초

const GroupPage = () => {
  const { user: appDataUser } = useAppData();
  const { user: authUser, refreshUser } = useAuth();
  const user = authUser || appDataUser;
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [isLPInfoModalOpen, setIsLPInfoModalOpen] = useState(false);
  const [currentGroup, setCurrentGroup] = useState(null);
  const [groupMembers, setGroupMembers] = useState([]);
  const [todayVerifications, setTodayVerifications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  const fetchGroupData = useCallback(async (groupId) => {
    try {
      const [group, members, verifications] = await Promise.all([
        getGroup(groupId),
        getGroupMembers(groupId),
        api.get(`/verifications/group/${groupId}/today`),
      ]);
      setCurrentGroup(group);
      setGroupMembers(members);
      setTodayVerifications(verifications.filter((v) => !!v.image_url));
    } catch (error) {
      logError("그룹 데이터 로드 오류:", error);
    }
  }, []);

  useEffect(() => {
    if (!user?.groupId) {
      setCurrentGroup(null);
      setGroupMembers([]);
      setTodayVerifications([]);
      setIsLoading(false);
      return;
    }

    const groupId = user.groupId;
    setIsLoading(true);

    fetchGroupData(groupId).finally(() => setIsLoading(false));

    const timer = setInterval(() => fetchGroupData(groupId), POLL_INTERVAL);
    return () => clearInterval(timer);
  }, [user?.groupId, fetchGroupData]);

  const handleCopyCode = async () => {
    const code = currentGroup?.code || "";
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const textArea = document.createElement("textarea");
      textArea.value = code;
      textArea.style.position = "fixed";
      textArea.style.opacity = "0";
      document.body.appendChild(textArea);
      textArea.select();
      try {
        document.execCommand("copy");
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch (err) {
        logError("복사 실패:", err);
      }
      document.body.removeChild(textArea);
    }
  };

  return (
    <div className="group-page">
      {isLoading ? (
        <div className="group-content">
          <div className="group-info-card">
            <div className="group-info-header">
              <div style={{ flex: 1 }}>
                <Skeleton width="120px" height="24px" style={{ marginBottom: "8px" }} />
                <Skeleton width="100px" height="16px" />
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <Skeleton width="60px" height="28px" borderRadius="12px" />
                <Skeleton width="32px" height="32px" borderRadius="8px" />
              </div>
            </div>
            <div className="group-info-stats" style={{ marginTop: "20px" }}>
              <Skeleton width="80px" height="60px" borderRadius="12px" />
              <Skeleton width="80px" height="60px" borderRadius="12px" />
              <Skeleton width="80px" height="60px" borderRadius="12px" />
            </div>
          </div>
          <section className="group-section">
            <Skeleton width="100px" height="20px" style={{ marginBottom: "16px" }} />
            <div className="group-members-list">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="group-member-item">
                  <Skeleton width="40px" height="40px" borderRadius="50%" />
                  <div style={{ flex: 1, marginLeft: "12px" }}>
                    <Skeleton width="60%" height="16px" />
                    <Skeleton width="40%" height="14px" style={{ marginTop: "8px" }} />
                  </div>
                  <Skeleton width="60px" height="20px" />
                </div>
              ))}
            </div>
          </section>
        </div>
      ) : !currentGroup ? (
        <div className="group-empty-state">
          <h3>그룹에 참여해보세요</h3>
          <p>함께 인증하고 경쟁하며 환경 보호에 동참하세요</p>
          <div className="group-empty-actions">
            <button className="group-button group-button-primary" onClick={() => setIsCreateModalOpen(true)}>
              그룹 만들기
            </button>
            <button className="group-button group-button-secondary" onClick={() => setIsJoinModalOpen(true)}>
              그룹 참여하기
            </button>
          </div>
        </div>
      ) : (
        <div className="group-content">
          <div className="group-info-card">
            <div className="group-info-header">
              <div>
                <h3>{currentGroup.name || "그룹 이름"}</h3>
                <p
                  className={`group-code ${copied ? "copied" : ""}`}
                  onClick={handleCopyCode}
                  style={{ cursor: "pointer" }}
                  title="클릭하여 복사"
                >
                  코드: {currentGroup.code || "ABC123"}
                </p>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <div className="group-info-badge">
                  {currentGroup.created_by === user.id ? "그룹장" : "멤버"}
                </div>
                <button
                  className="group-settings-btn"
                  onClick={() => setIsSettingsModalOpen(true)}
                  title="그룹 설정"
                  aria-label="그룹 설정"
                >
                  <SettingsIcon />
                </button>
              </div>
            </div>

            {currentGroup.announcement && (
              <div className="group-announcement">
                <div className="group-announcement-header">
                  <span className="group-announcement-icon">📢</span>
                  <span className="group-announcement-label">공지사항</span>
                </div>
                <p className="group-announcement-content">{currentGroup.announcement}</p>
              </div>
            )}

            <div className="group-info-stats">
              <div className="stat-pill streak">
                <p>멤버</p>
                <strong>{groupMembers.length || 1}명</strong>
              </div>
              <div className="stat-pill total">
                <p>오늘 인증</p>
                <strong>{todayVerifications.length}명</strong>
              </div>
              <div
                className="stat-pill rank"
                onClick={() => setIsLPInfoModalOpen(true)}
                style={{ cursor: "pointer" }}
                title="그룹 LP 정보"
              >
                <p>그룹 LP</p>
                <strong>{groupMembers.reduce((sum, m) => sum + (m.lp || 0), 0)}</strong>
              </div>
            </div>
          </div>

          <section className="group-section">
            <h4 className="group-section-title">멤버 목록</h4>
            <div className="group-members-list">
              {groupMembers.length > 0 ? (
                (() => {
                  const verifiedMemberIds = new Set(todayVerifications.map((v) => v.user_id));
                  const allMembersVerified = groupMembers.length > 0 && groupMembers.every((m) => verifiedMemberIds.has(m.user_id));

                  return groupMembers
                    .sort((a, b) => {
                      const aVerified = verifiedMemberIds.has(a.user_id);
                      const bVerified = verifiedMemberIds.has(b.user_id);
                      if (aVerified !== bVerified) return bVerified ? 1 : -1;
                      return (b.lp || 0) - (a.lp || 0);
                    })
                    .map((member, index) => {
                      const isVerified = verifiedMemberIds.has(member.user_id);
                      const todayLP = isVerified ? 10 : 0;
                      const bonusLP = allMembersVerified && isVerified ? 30 : 0;
                      const totalTodayLP = todayLP + bonusLP;

                      return (
                        <div key={member.user_id || index} className="group-member-item">
                          <div className="group-member-avatar">
                            {member.user?.photo_url ? (
                              <img src={member.user.photo_url} alt={member.user?.username} />
                            ) : (
                              <span>{member.user?.username?.[0] || "?"}</span>
                            )}
                          </div>
                          <div className="group-member-info">
                            <div className="group-member-name">
                              {member.user?.username || "이름 없음"}
                              {member.user_id === currentGroup.created_by && (
                                <span className="group-member-badge">그룹장</span>
                              )}
                              {isVerified && (
                                <span className="group-member-verified-badge">✓</span>
                              )}
                            </div>
                            <div className="group-member-meta">
                              총 {member.user?.lp || 0} LP · {member.user?.streak_days || 0}일 연속
                            </div>
                          </div>
                          <div className="group-member-lp-info">
                            <div className="group-member-total-lp">{member.user?.lp || 0} LP</div>
                            {totalTodayLP > 0 ? (
                              <div className="group-member-today-lp">
                                <span>오늘 +{todayLP}</span>
                                {bonusLP > 0 && <span className="group-member-bonus-lp">+{bonusLP}</span>}
                              </div>
                            ) : (
                              <div className="group-member-today-lp empty">오늘 0</div>
                            )}
                          </div>
                        </div>
                      );
                    });
                })()
              ) : (
                <div className="group-empty-members"><p>아직 멤버가 없어요</p></div>
              )}
            </div>
          </section>

          <section className="group-section">
            <h4 className="group-section-title">오늘의 인증</h4>
            {todayVerifications.length > 0 ? (
              <div className="group-verification-gallery">
                {todayVerifications.map((verification, index) => (
                  <div key={verification.id || index} className="group-verification-item">
                    <img
                      src={verification.image_url}
                      alt={`${verification.user_name || "사용자"}의 인증`}
                      onError={(e) => { e.target.style.display = "none"; }}
                    />
                    <div className="group-verification-overlay">
                      <div className="group-verification-info">
                        <span className="group-verification-name">{verification.user_name || "사용자"}</span>
                        {verification.created_at && (
                          <span className="group-verification-time">{formatTimeAgo(verification.created_at)}</span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="group-empty-verifications"><p>아직 오늘 인증한 멤버가 없어요</p></div>
            )}
          </section>
        </div>
      )}

      <CreateGroupModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSuccess={async (result) => {
          if (result?.group_id) {
            try {
              await refreshUser();
              await fetchGroupData(result.group_id);
            } catch (error) {
              logError("그룹 정보 로드 오류:", error);
            }
          }
        }}
      />

      <JoinGroupModal
        isOpen={isJoinModalOpen}
        onClose={() => setIsJoinModalOpen(false)}
        onSuccess={async (result) => {
          if (result?.group_id) {
            try {
              await refreshUser();
              await fetchGroupData(result.group_id);
            } catch (error) {
              logError("그룹 정보 로드 오류:", error);
            }
          }
        }}
      />

      <GroupSettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
        group={currentGroup}
        members={groupMembers}
        onUpdateGroupName={async (newName) => {
          await updateGroupName(currentGroup.id, newName);
          await fetchGroupData(currentGroup.id);
        }}
        onUpdateAnnouncement={async (announcement) => {
          await updateAnnouncement(currentGroup.id, announcement);
          await fetchGroupData(currentGroup.id);
        }}
        onRemoveMember={async (memberId) => {
          await removeMember(currentGroup.id, memberId);
          await fetchGroupData(currentGroup.id);
        }}
        onLeaveGroup={async () => {
          await leaveGroup(currentGroup.id);
          await refreshUser();
          setCurrentGroup(null);
          setGroupMembers([]);
        }}
        onDeleteGroup={async () => {
          await deleteGroup(currentGroup.id);
          await refreshUser();
          setCurrentGroup(null);
          setGroupMembers([]);
        }}
      />

      <GroupLPInfoModal
        isOpen={isLPInfoModalOpen}
        onClose={() => setIsLPInfoModalOpen(false)}
        members={groupMembers}
      />
    </div>
  );
};

export default GroupPage;