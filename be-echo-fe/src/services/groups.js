import { api } from "../api/client";
import { logError } from "../utils/logger";

/** 그룹 생성 */
export const createGroup = async (name) => {
  try {
    return await api.post("/groups", { name });
  } catch (error) {
    logError("그룹 생성 오류:", error);
    throw error;
  }
};

/** 그룹 코드로 참여 */
export const joinGroup = async (code) => {
  try {
    return await api.post("/groups/join", { code });
  } catch (error) {
    logError("그룹 참여 오류:", error);
    throw error;
  }
};

/** 그룹 정보 조회 */
export const getGroup = async (groupId) => {
  try {
    return await api.get(`/groups/${groupId}`);
  } catch (error) {
    logError("그룹 조회 오류:", error);
    throw error;
  }
};

/** 멤버 목록 조회 */
export const getGroupMembers = async (groupId) => {
  try {
    return await api.get(`/groups/${groupId}/members`);
  } catch (error) {
    logError("멤버 목록 조회 오류:", error);
    throw error;
  }
};

/** 그룹 나가기 */
export const leaveGroup = async (groupId) => {
  try {
    return await api.post(`/groups/${groupId}/leave`);
  } catch (error) {
    logError("그룹 나가기 오류:", error);
    throw error;
  }
};

/** 그룹 삭제 (그룹장만) */
export const deleteGroup = async (groupId) => {
  try {
    return await api.delete(`/groups/${groupId}`);
  } catch (error) {
    logError("그룹 삭제 오류:", error);
    throw error;
  }
};

/** 멤버 방출 (그룹장만) */
export const removeMember = async (groupId, memberId) => {
  try {
    return await api.delete(`/groups/${groupId}/members/${memberId}`);
  } catch (error) {
    logError("멤버 방출 오류:", error);
    throw error;
  }
};

/** 그룹 이름 변경 (그룹장만) */
export const updateGroupName = async (groupId, name) => {
  try {
    return await api.put(`/groups/${groupId}/name`, { name });
  } catch (error) {
    logError("그룹 이름 변경 오류:", error);
    throw error;
  }
};

/** 공지사항 수정 (그룹장만) */
export const updateAnnouncement = async (groupId, announcement) => {
  try {
    return await api.put(`/groups/${groupId}/announcement`, { announcement });
  } catch (error) {
    logError("공지사항 수정 오류:", error);
    throw error;
  }
};