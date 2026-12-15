import { useState } from "react";
import { useSearchParams } from "react-router-dom";

function EasyLogin(){
  const [searchParams] = useSearchParams();
  const [localError, setLocalError] = useState("");
  const error = localError || searchParams.get("oauthError");

  const startLogin = async (provider) => {
    setLocalError("");
    try {
      const response = await fetch(`http://localhost:8080/oauth/status/${provider}`, {
        credentials: "include",
      });
      const result = await response.json();
      if (!response.ok || !result.configured) {
        setLocalError(result.message || "로그인 설정이 필요합니다.");
        return;
      }
      window.location.assign(`http://localhost:8080/oauth/${provider}`);
    } catch (requestError) {
      console.error(requestError);
      setLocalError("백엔드 서버를 다시 실행한 뒤 시도해 주세요.");
    }
  };

  const buttonClass = "flex h-12 w-12 items-center justify-center rounded-full shadow-sm transition hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus:ring-4 focus:ring-(--brand-100)";

  return(
    <div>
      <div className="flex justify-center gap-3">
        <button type="button" className={`${buttonClass} bg-[#FEE500]`} aria-label="카카오로 로그인" onClick={() => startLogin("kakao")}>
          <svg aria-hidden="true" className="h-6 w-6" viewBox="0 0 28 24" fill="none">
            <path fill="#181600" d="M14 1C6.27 1 0 5.93 0 12c0 3.9 2.59 7.32 6.49 9.27l-1.34 4.91c-.12.44.38.79.76.54l5.86-3.87c.72.1 1.47.15 2.23.15 7.73 0 14-4.93 14-11S21.73 1 14 1Z"/>
          </svg>
        </button>
        <button type="button" className={`${buttonClass} bg-[#03C75A]`} aria-label="네이버로 로그인" onClick={() => startLogin("naver")}>
          <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24" fill="none">
            <path fill="white" d="M16.27 12.91 7.36 0H0v24h7.73V11.09L16.64 24H24V0h-7.73v12.91Z"/>
          </svg>
        </button>
        <button type="button" className={`${buttonClass} border border-stone-200 bg-white`} aria-label="구글로 로그인" onClick={() => startLogin("google")}>
          <svg aria-hidden="true" className="h-6 w-6" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M21.6 12.23c0-.71-.06-1.4-.18-2.07H12v3.87h5.38a4.6 4.6 0 0 1-1.99 3.02v2.51h3.23c1.89-1.74 2.98-4.3 2.98-7.33Z"/>
            <path fill="#34A853" d="M12 22c2.7 0 4.96-.9 6.62-2.44l-3.23-2.51c-.9.6-2.04.95-3.39.95-2.6 0-4.81-1.76-5.6-4.13H3.06v2.59A10 10 0 0 0 12 22Z"/>
            <path fill="#FBBC05" d="M6.4 13.87A6 6 0 0 1 6.09 12c0-.65.11-1.29.31-1.87V7.54H3.06A10 10 0 0 0 2 12c0 1.61.39 3.14 1.06 4.46l3.34-2.59Z"/>
            <path fill="#EA4335" d="M12 6c1.47 0 2.79.5 3.82 1.49l2.87-2.87A9.62 9.62 0 0 0 12 2a10 10 0 0 0-8.94 5.54l3.34 2.59C7.19 7.76 9.4 6 12 6Z"/>
          </svg>
        </button>
      </div>
      {error && <p role="alert" className="mt-3 text-center text-sm text-red-600">{error}</p>}
    </div>

  )
}

export default EasyLogin;
