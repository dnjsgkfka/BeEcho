import React, { useState, useEffect, useCallback } from "react";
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

const btnPrimary = "py-2.5 px-5 max-[640px]:py-3 max-[640px]:px-5 border-none rounded-xl text-sm font-semibold cursor-pointer transition-all duration-200 tracking-[-0.2px] bg-[#05c46b] text-white [box-shadow:0_2px_8px_rgba(5,196,107,0.2)] hover:bg-[#04a85a] hover:[box-shadow:0_4px_12px_rgba(5,196,107,0.3)] hover:-translate-y-px active:translate-y-0 active:[box-shadow:0_2px_6px_rgba(5,196,107,0.2)]";
const btnSecondary = "py-2.5 px-5 max-[640px]:py-3 max-[640px]:px-5 border border-[rgba(5,196,107,0.15)] rounded-xl text-sm font-semibold cursor-pointer transition-all duration-200 tracking-[-0.2px] bg-[rgba(5,196,107,0.08)] text-[#05c46b] hover:bg-[rgba(5,196,107,0.12)] hover:border-[rgba(5,196,107,0.25)] hover:-translate-y-px active:translate-y-0";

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
    <div>
      {isLoading ? (
        <div className="px-[26px] max-[640px]:px-0 pb-5">
          <div className="bg-white rounded-2xl max-[640px]:rounded-xl p-5 max-[640px]:p-4 mb-6 max-[640px]:mb-5">
            <div className="flex justify-between items-start mb-4 max-[640px]:mb-3">
              <div style={{ flex: 1 }}>
                <Skeleton width="120px" height="24px" style={{ marginBottom: "8px" }} />
                <Skeleton width="100px" height="16px" />
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <Skeleton width="60px" height="28px" borderRadius="12px" />
                <Skeleton width="32px" height="32px" borderRadius="8px" />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3 max-[640px]:gap-2.5 mt-5 max-[640px]:mt-4">
              <Skeleton width="80px" height="60px" borderRadius="12px" />
              <Skeleton width="80px" height="60px" borderRadius="12px" />
              <Skeleton width="80px" height="60px" borderRadius="12px" />
            </div>
          </div>
          <section className="mb-8 max-[640px]:mb-4">
            <Skeleton width="100px" height="20px" style={{ marginBottom: "16px" }} />
            <div className="grid [grid-template-columns:repeat(auto-fill,minmax(280px,1fr))] max-[640px]:[grid-template-columns:1fr] gap-2.5 max-[640px]:gap-2">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="flex items-center gap-3 p-3 bg-white rounded-xl border border-[rgba(9,19,31,0.08)] min-w-0">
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
        <div className="text-center py-[60px] max-[640px]:py-12 px-[26px] max-[640px]:px-5 flex flex-col items-center gap-3 max-[640px]:gap-2.5">
          <h3 className="m-0 text-[22px] max-[640px]:text-xl font-bold text-[var(--text)] tracking-[-0.3px]">그룹에 참여해보세요</h3>
          <p className="m-0 text-[15px] max-[640px]:text-sm text-[var(--muted)] leading-relaxed max-w-[320px] max-[640px]:max-w-[280px]">함께 인증하고 경쟁하며 환경 보호에 동참하세요</p>
          <div className="flex flex-row gap-2.5 max-[640px]:gap-2 w-full max-w-[320px] max-[640px]:max-w-full mt-7 max-[640px]:mt-6 justify-center">
            <button className={btnPrimary} onClick={() => setIsCreateModalOpen(true)}>
              그룹 만들기
            </button>
            <button className={btnSecondary} onClick={() => setIsJoinModalOpen(true)}>
              그룹 참여하기
            </button>
          </div>
        </div>
      ) : (
        <div className="px-[26px] max-[640px]:px-0 pb-5">
          <div className="bg-white rounded-2xl max-[640px]:rounded-xl p-5 max-[640px]:p-4 mb-6 max-[640px]:mb-5">
            <div className="flex justify-between items-start mb-4 max-[640px]:mb-3">
              <div>
                <h3 className="m-0 mb-1.5 max-[640px]:mb-1 text-[22px] max-[640px]:text-lg font-bold text-[var(--text)]">{currentGroup.name || "그룹 이름"}</h3>
                <p
                  className={`m-0 text-sm tracking-[1px] transition-all duration-200 select-none relative cursor-pointer hover:opacity-90 ${copied ? "group-code-copied text-[#05c46b]" : "text-[var(--muted)] hover:text-[#05c46b]"}`}
                  onClick={handleCopyCode}
                  style={{ cursor: "pointer" }}
                  title="클릭하여 복사"
                >
                  코드: {currentGroup.code || "ABC123"}
                </p>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <div className="py-1.5 max-[640px]:py-[5px] px-3 max-[640px]:px-2.5 bg-[rgba(5,196,107,0.1)] text-[#05c46b] rounded-lg text-xs max-[640px]:text-[11px] font-semibold border border-[rgba(5,196,107,0.15)]">
                  {currentGroup.created_by === user.id ? "그룹장" : "멤버"}
                </div>
                <button
                  className="bg-transparent border-none cursor-pointer p-2 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-[10px] transition-all duration-200 text-[var(--text)] opacity-70 hover:bg-[rgba(9,19,31,0.05)] hover:opacity-100 active:bg-[rgba(9,19,31,0.08)] [&>svg]:w-5 [&>svg]:h-5"
                  onClick={() => setIsSettingsModalOpen(true)}
                  title="그룹 설정"
                  aria-label="그룹 설정"
                >
                  <SettingsIcon />
                </button>
              </div>
            </div>

            {currentGroup.announcement && (
              <div className="mt-5 max-[640px]:mt-4">
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-lg leading-none">📢</span>
                  <span className="text-[13px] font-bold text-[var(--text)] tracking-[-0.3px]">공지사항</span>
                </div>
                <p className="m-0 py-4 max-[640px]:py-3.5 px-[18px] max-[640px]:px-4 bg-[rgba(9,19,31,0.02)] border border-[rgba(9,19,31,0.06)] rounded-xl max-[640px]:rounded-[10px] text-sm max-[640px]:text-[13px] text-[var(--text)] leading-relaxed whitespace-pre-wrap">{currentGroup.announcement}</p>
              </div>
            )}

            <div className="grid grid-cols-3 gap-3 max-[640px]:gap-2.5 mt-5 max-[640px]:mt-4">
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

          <section className="mb-8 max-[640px]:mb-4">
            <h4 className="m-0 mb-4 max-[640px]:mb-3 text-lg max-[640px]:text-base font-bold text-[var(--text)]">멤버 목록</h4>
            <div className="grid [grid-template-columns:repeat(auto-fill,minmax(280px,1fr))] max-[640px]:[grid-template-columns:1fr] gap-2.5 max-[640px]:gap-2 max-h-[600px] max-[640px]:max-h-[500px] overflow-y-auto pr-1">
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
                        <div key={member.user_id || index} className="flex items-center gap-3 max-[640px]:gap-2.5 p-3 bg-white rounded-xl border border-[rgba(9,19,31,0.08)] transition-all duration-200 min-w-0 hover:border-[rgba(5,196,107,0.2)] hover:[box-shadow:0_2px_8px_rgba(5,196,107,0.1)]">
                          <div className="w-12 h-12 max-[640px]:w-11 max-[640px]:h-11 rounded-full bg-[#05c46b] flex items-center justify-center text-white font-bold text-lg max-[640px]:text-base shrink-0 overflow-hidden">
                            {member.user?.photo_url ? (
                              <img src={member.user.photo_url} alt={member.user?.username} className="w-full h-full object-cover" />
                            ) : (
                              <span>{member.user?.username?.[0] || "?"}</span>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-[15px] max-[640px]:text-sm font-semibold text-[var(--text)] mb-1 max-[640px]:mb-[3px] flex items-center gap-1.5">
                              {member.user?.username || "이름 없음"}
                              {member.user_id === currentGroup.created_by && (
                                <span className="py-0.5 px-2 max-[640px]:px-1.5 bg-[rgba(5,196,107,0.15)] text-[#05c46b] rounded-lg text-[11px] max-[640px]:text-[10px] font-semibold whitespace-nowrap">그룹장</span>
                              )}
                              {isVerified && (
                                <span className="text-xs text-[#10b981] font-bold ml-1">✓</span>
                              )}
                            </div>
                            <div className="text-xs max-[640px]:text-[11px] text-[var(--muted)]">
                              총 {member.user?.lp || 0} LP · {member.user?.streak_days || 0}일 연속
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-1 text-right">
                            <div className="text-base max-[640px]:text-[15px] font-bold text-[#05c46b]">{member.user?.lp || 0} LP</div>
                            {totalTodayLP > 0 ? (
                              <div className="text-xs max-[640px]:text-[11px] text-[var(--muted)] flex items-center gap-1">
                                <span className="text-[var(--primary)] font-semibold">오늘 +{todayLP}</span>
                                {bonusLP > 0 && <span className="text-[#10b981] font-semibold bg-[rgba(16,185,129,0.1)] py-0.5 px-1.5 max-[640px]:px-[5px] rounded text-[11px] max-[640px]:text-[10px]">+{bonusLP}</span>}
                              </div>
                            ) : (
                              <div className="text-xs max-[640px]:text-[11px] text-[var(--muted)] flex items-center gap-1 opacity-50">오늘 0</div>
                            )}
                          </div>
                        </div>
                      );
                    });
                })()
              ) : (
                <div className="text-center py-10 px-5 text-[var(--muted)] text-sm"><p>아직 멤버가 없어요</p></div>
              )}
            </div>
          </section>

          <section className="mb-8 max-[640px]:mb-4">
            <h4 className="m-0 mb-4 max-[640px]:mb-3 text-lg max-[640px]:text-base font-bold text-[var(--text)]">오늘의 인증</h4>
            {todayVerifications.length > 0 ? (
              <div className="grid grid-cols-3 max-[640px]:grid-cols-2 gap-2 max-[640px]:gap-1.5">
                {todayVerifications.map((verification, index) => (
                  <div key={verification.id || index} className="relative aspect-square rounded-xl max-[640px]:rounded-[10px] overflow-hidden bg-[rgba(9,19,31,0.05)]">
                    <img
                      src={verification.image_url}
                      alt={`${verification.user_name || "사용자"}의 인증`}
                      className="w-full h-full object-cover"
                      onError={(e) => { e.target.style.display = "none"; }}
                    />
                    <div className="absolute bottom-0 left-0 right-0 [background:linear-gradient(to_top,rgba(0,0,0,0.85),rgba(0,0,0,0.4),transparent)] py-3 max-[640px]:py-2.5 px-2 max-[640px]:px-1.5 flex items-end">
                      <div className="flex flex-col gap-0.5 w-full">
                        <span className="text-[13px] max-[640px]:text-xs text-white font-bold [text-shadow:0_1px_2px_rgba(0,0,0,0.5)] leading-tight">{verification.user_name || "사용자"}</span>
                        {verification.created_at && (
                          <span className="text-[10px] max-[640px]:text-[9px] text-[rgba(255,255,255,0.85)] font-medium [text-shadow:0_1px_2px_rgba(0,0,0,0.5)]">{formatTimeAgo(verification.created_at)}</span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-10 px-5 text-[var(--muted)] text-sm"><p>아직 오늘 인증한 멤버가 없어요</p></div>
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
