import { api } from "../api/client";
import { logError } from "../utils/logger";
import { DEFAULT_RANKING_LIMIT } from "../constants/app";

/** 개인 랭킹 목록 */
export const getPersonalRankings = async (limitCount = DEFAULT_RANKING_LIMIT) => {
  try {
    return await api.get(`/rankings/personal?limit=${limitCount}`);
  } catch (error) {
    logError("개인 랭킹 가져오기 오류:", error);
    return [];
  }
};

/** 그룹 랭킹 목록 */
export const getGroupRankings = async (limitCount = DEFAULT_RANKING_LIMIT) => {
  try {
    return await api.get(`/rankings/groups?limit=${limitCount}`);
  } catch (error) {
    logError("그룹 랭킹 가져오기 오류:", error);
    return [];
  }
};

/** 전체 유저 수 */
export const getTotalPersonalCount = async () => {
  try {
    const data = await api.get("/rankings/personal/count");
    return data.count;
  } catch (error) {
    logError("전체 개인 수 가져오기 오류:", error);
    return 0;
  }
};

/** 전체 그룹 수 */
export const getTotalGroupCount = async () => {
  try {
    const data = await api.get("/rankings/groups/count");
    return data.count;
  } catch (error) {
    logError("전체 그룹 수 가져오기 오류:", error);
    return 0;
  }
};