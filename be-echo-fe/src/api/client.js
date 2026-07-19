const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

/**
 * 저장된 access_token 반환
 */
export const getToken = () => localStorage.getItem("access_token");

/**
 * 토큰 저장
 */
export const setTokens = (accessToken, refreshToken) => {
  localStorage.setItem("access_token", accessToken);
  if (refreshToken) localStorage.setItem("refresh_token", refreshToken);
};

/**
 * 토큰 삭제 (로그아웃 시 사용)
 */
export const clearTokens = () => {
  localStorage.removeItem("access_token");
  localStorage.removeItem("refresh_token");
};

/**
 * API 요청을 보내는 기본 함수.
 * Authorization 헤더에 JWT 토큰을 자동으로 첨부.
 *
 * @param {string} path - API 경로 (예: "/auth/login")
 * @param {RequestInit} options - fetch 옵션 (method, body 등)
 * @returns {Promise<any>} 응답 JSON
 */
const request = async (path, options = {}) => {
  const token = getToken();

  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(error.detail || "요청 실패");
  }

  // 204 No Content 등 응답 본문이 없는 경우 처리
  const text = await res.text();
  return text ? JSON.parse(text) : null;
};

export const api = {
  get: (path, options) => request(path, { method: "GET", ...options }),
  post: (path, body, options) =>
    request(path, { method: "POST", body: JSON.stringify(body), ...options }),
  put: (path, body, options) =>
    request(path, { method: "PUT", body: JSON.stringify(body), ...options }),
  delete: (path, options) => request(path, { method: "DELETE", ...options }),
};
