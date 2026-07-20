import React, { useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { GoogleIcon } from "../components/icons";
import { getFirebaseErrorMessage } from "../utils/errors";
import { logError } from "../utils/logger";

const LoginPage = () => {
  const { signInWithGoogle, signInWithEmail, signUpWithEmail, loading } =
    useAuth();
  const [mode, setMode] = useState("login"); // "login" or "signup"
  const [authMethod, setAuthMethod] = useState("email"); // "email" or "google"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const getErrorMessage = (error) => {
    return getFirebaseErrorMessage(
      error,
      "오류가 발생했습니다. 다시 시도해주세요."
    );
  };

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    setError(null);

    try {
      await signInWithGoogle();
    } catch (err) {
      logError("로그인 오류:", err);
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailAuth = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      if (mode === "login") {
        await signInWithEmail(email, password);
      } else {
        await signUpWithEmail(email, password, name);
      }
    } catch (err) {
      logError("인증 오류:", err);
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  const methodTabBase = "flex-1 px-4 py-2.5 border-none bg-transparent text-[var(--muted)] text-sm font-semibold cursor-pointer rounded-lg transition-all duration-200";
  const methodTabActive = "bg-white text-[var(--text)] [box-shadow:0_2px_4px_rgba(9,19,31,0.1)]";
  const modeTabBase = "flex-1 px-4 py-3 border-none border-b-2 border-b-transparent bg-transparent text-[var(--muted)] text-[15px] font-semibold cursor-pointer transition-all duration-200";
  const modeTabActive = "text-[#05c46b] border-b-[#05c46b]";

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center [background:linear-gradient(135deg,#f5fff9_0%,#ecfff5_100%)] p-5">
        <div className="flex flex-col items-center justify-center gap-4 text-[var(--muted)]">
          <div className="w-10 h-10 border-4 border-[rgba(5,196,107,0.1)] border-t-[#05c46b] rounded-full animate-spin"></div>
          <p>로딩 중...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center [background:linear-gradient(135deg,#f5fff9_0%,#ecfff5_100%)] p-5">
      <div className="w-full max-w-[400px] bg-white rounded-[24px] py-10 px-8 [box-shadow:0_20px_60px_rgba(9,19,31,0.1)]">
        <div className="text-center mb-10">
          <div className="text-[64px] mb-4">🌱</div>
          <h1 className="m-0 mb-2 text-[32px] font-bold text-[var(--text)]">BeEcho</h1>
          <p className="m-0 text-sm text-[var(--muted)]">텀블러 인증으로 지구를 지켜요</p>
        </div>

        {/* 인증 방법 선택 */}
        <div className="flex gap-2 mb-6 p-1 bg-[rgba(9,19,31,0.05)] rounded-xl">
          <button
            className={`${methodTabBase} ${authMethod === "email" ? methodTabActive : ""}`}
            onClick={() => { setAuthMethod("email"); setError(null); }}
          >
            이메일
          </button>
          <button
            className={`${methodTabBase} ${authMethod === "google" ? methodTabActive : ""}`}
            onClick={() => { setAuthMethod("google"); setError(null); }}
          >
            구글
          </button>
        </div>

        <div className="flex flex-col gap-5">
          {authMethod === "google" ? (
            <>
              <button
                className="w-full px-6 py-4 border-2 border-[rgba(9,19,31,0.1)] rounded-xl text-base font-semibold cursor-pointer flex items-center justify-center gap-3 transition-all duration-200 bg-white text-[var(--text)] [box-shadow:0_2px_8px_rgba(9,19,31,0.05)] min-h-[44px] hover:border-[rgba(9,19,31,0.2)] hover:[box-shadow:0_4px_12px_rgba(9,19,31,0.1)] disabled:opacity-70 disabled:cursor-not-allowed"
                onClick={handleGoogleSignIn}
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-[rgba(5,196,107,0.1)] border-t-[#05c46b] rounded-full animate-spin"></div>
                    <span>로그인 중...</span>
                  </>
                ) : (
                  <>
                    <GoogleIcon />
                    <span>구글로 로그인</span>
                  </>
                )}
              </button>

              <div className="text-center pt-5 border-t border-[rgba(9,19,31,0.08)]">
                <p className="m-0 text-[13px] text-[var(--muted)] leading-[1.6]">
                  구글 계정으로 간편하게 로그인하고
                  <br />
                  텀블러 인증을 시작해보세요!
                </p>
              </div>
            </>
          ) : (
            <>
              {/* 로그인/회원가입 전환 */}
              <div className="flex gap-2 mb-6">
                <button
                  className={`${modeTabBase} ${mode === "login" ? modeTabActive : ""}`}
                  onClick={() => { setMode("login"); setError(null); }}
                >
                  로그인
                </button>
                <button
                  className={`${modeTabBase} ${mode === "signup" ? modeTabActive : ""}`}
                  onClick={() => { setMode("signup"); setError(null); }}
                >
                  회원가입
                </button>
              </div>

              <form className="flex flex-col gap-4" onSubmit={handleEmailAuth}>
                {mode === "signup" && (
                  <div className="flex flex-col gap-2">
                    <label className="text-sm font-semibold text-[var(--text)]" htmlFor="name">이름</label>
                    <input
                      id="name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="이름을 입력하세요"
                      required
                      disabled={isLoading}
                      className="px-4 py-3.5 border-2 border-[rgba(9,19,31,0.1)] rounded-xl text-base transition-all duration-200 bg-white font-[inherit] focus:outline-none focus:border-[#05c46b] focus:[box-shadow:0_0_0_3px_rgba(5,196,107,0.1)] disabled:opacity-60 disabled:cursor-not-allowed"
                    />
                  </div>
                )}

                <div className="flex flex-col gap-2">
                  <label className="text-sm font-semibold text-[var(--text)]" htmlFor="email">이메일</label>
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="이메일을 입력하세요"
                    required
                    disabled={isLoading}
                    className="px-4 py-3.5 border-2 border-[rgba(9,19,31,0.1)] rounded-xl text-base transition-all duration-200 bg-white font-[inherit] focus:outline-none focus:border-[#05c46b] focus:[box-shadow:0_0_0_3px_rgba(5,196,107,0.1)] disabled:opacity-60 disabled:cursor-not-allowed"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-sm font-semibold text-[var(--text)]" htmlFor="password">비밀번호</label>
                  <input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="비밀번호를 입력하세요"
                    required
                    minLength={6}
                    disabled={isLoading}
                    className="px-4 py-3.5 border-2 border-[rgba(9,19,31,0.1)] rounded-xl text-base transition-all duration-200 bg-white font-[inherit] focus:outline-none focus:border-[#05c46b] focus:[box-shadow:0_0_0_3px_rgba(5,196,107,0.1)] disabled:opacity-60 disabled:cursor-not-allowed"
                  />
                </div>

                {error && <p className="m-0 p-3 bg-[#fee] text-[#c33] rounded-lg text-sm text-center">{error}</p>}

                <button
                  type="submit"
                  className="w-full px-6 py-4 border-none rounded-xl text-base font-semibold cursor-pointer flex items-center justify-center gap-3 transition-all duration-200 bg-[#05c46b] text-white min-h-[44px] hover:bg-[#04a85a] disabled:opacity-70 disabled:cursor-not-allowed"
                  disabled={isLoading || !email || !password || (mode === "signup" && !name)}
                >
                  {isLoading ? "처리 중..." : mode === "login" ? "로그인" : "회원가입"}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
