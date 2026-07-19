import React, { createContext, useContext, useEffect, useState } from "react";
import { api, setTokens, clearTokens, getToken } from "../api/client";
import { logError } from "../utils/logger";

const AuthContext = createContext({
  user: null,
  loading: true,
  signInWithEmail: () => Promise.resolve(),
  signUpWithEmail: () => Promise.resolve(),
  logout: () => Promise.resolve(),
  refreshUser: () => Promise.resolve(),
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // 앱 시작 시 토큰이 있으면 유저 정보 복원
  useEffect(() => {
    const restoreUser = async () => {
      const token = getToken();
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const data = await api.get("/profile/me");
        setUser(data);
      } catch {
        clearTokens();
      } finally {
        setLoading(false);
      }
    };
    restoreUser();
  }, []);

  const signInWithEmail = async (email, password) => {
    try {
      const data = await api.post("/auth/login", { email, password });
      setTokens(data.access_token, data.refresh_token);
      const me = await api.get("/profile/me");
      setUser(me);
    } catch (error) {
      logError("로그인 오류:", error);
      throw error;
    }
  };

  const signUpWithEmail = async (email, password, username) => {
    try {
      const data = await api.post("/auth/register", { email, password, username });
      setTokens(data.access_token, data.refresh_token);
      const me = await api.get("/profile/me");
      setUser(me);
    } catch (error) {
      logError("회원가입 오류:", error);
      throw error;
    }
  };

  const logout = () => {
    clearTokens();
    setUser(null);
  };

  const refreshUser = async () => {
    try {
      const data = await api.get("/profile/me");
      setUser(data);
    } catch (error) {
      logError("유저 정보 갱신 오류:", error);
    }
  };

  const value = {
    user,
    loading,
    signInWithEmail,
    signUpWithEmail,
    logout,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};