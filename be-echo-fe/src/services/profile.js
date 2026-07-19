import { api } from "../api/client";
import { getToken } from "../api/client";
import { logError } from "../utils/logger";

/**
 * 프로필 이미지 업로드
 * @param {string} imageDataUrl - Base64 이미지 데이터 URL
 * @returns {Promise<string>} 업로드된 이미지 URL
 */
export const uploadProfileImage = async (imageDataUrl) => {
  try {
    const res = await fetch(imageDataUrl);
    const blob = await res.blob();

    const formData = new FormData();
    formData.append("file", blob, "profile.jpg");

    const token = getToken();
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
    logError("프로필 사진 업로드 오류:", error);
    throw error;
  }
};

/**
 * 프로필 수정 (이름, 유저네임, 프로필 사진)
 */
export const updateProfile = async ({ name, username, photo_url }) => {
  try {
    return await api.put("/profile/me", { name, username, photo_url });
  } catch (error) {
    logError("프로필 수정 오류:", error);
    throw error;
  }
};