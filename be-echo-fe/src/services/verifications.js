import { api } from "../api/client";
import { logError } from "../utils/logger";
import { getLocalDateString } from "../utils/date";

/**
 * 이미지를 백엔드에 업로드하고 URL 반환
 * @param {string} imageDataUrl - Base64 이미지 데이터 URL
 * @returns {Promise<string>} 업로드된 이미지 URL
 */
export const uploadVerificationImage = async (imageDataUrl) => {
  try {
    const res = await fetch(imageDataUrl);
    const blob = await res.blob();

    const formData = new FormData();
    formData.append("file", blob, "verification.jpg");

    const token = (await import("../api/client")).getToken();
    const response = await fetch(
      `${import.meta.env.VITE_API_BASE_URL || "http://localhost:8000"}/upload`,
      {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: formData,
      }
    );

    if (!response.ok) throw new Error("이미지 업로드 실패");
    const data = await response.json();
    return data.url;
  } catch (error) {
    logError("이미지 업로드 오류:", error);
    throw error;
  }
};

/** 인증 기록 저장 */
export const saveVerification = async ({ groupId, imageUrl, success, confidence }) => {
  try {
    const date = getLocalDateString(new Date());
    return await api.post("/verifications", {
      group_id: groupId,
      image_url: imageUrl,
      is_verified: success,
      confidence: confidence ? String(confidence) : null,
      date,
    });
  } catch (error) {
    logError("인증 기록 저장 오류:", error);
    throw error;
  }
};

/** 오늘 인증 여부 확인 */
export const checkTodayVerification = async () => {
  try {
    const date = getLocalDateString(new Date());
    const data = await api.get(`/verifications/today?date=${date}`);
    return data.verified;
  } catch (error) {
    logError("오늘 인증 확인 오류:", error);
    return false;
  }
};

/** 최근 인증 기록 */
export const getRecentVerifications = async (limitCount = 6) => {
  try {
    return await api.get(`/verifications/recent?limit=${limitCount}`);
  } catch (error) {
    logError("최근 인증 기록 가져오기 오류:", error);
    return [];
  }
};

/** 인증 성공 날짜 목록 */
export const getVerifiedDates = async () => {
  try {
    const data = await api.get("/verifications/dates");
    return data.dates;
  } catch (error) {
    logError("인증 날짜 가져오기 오류:", error);
    return [];
  }
};