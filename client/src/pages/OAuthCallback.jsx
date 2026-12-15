import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LoginContext } from "../context/loginContext";

function OAuthCallback() {
  const navigate = useNavigate();
  const { loginHandle } = useContext(LoginContext);
  const [message, setMessage] = useState("간편 로그인을 완료하고 있어요.");

  useEffect(() => {
    const finishLogin = async () => {
      try {
        const response = await fetch("http://localhost:8080/auth/check", {
          credentials: "include",
        });
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.msg || "로그인 확인 실패");

        sessionStorage.setItem("id", result.user.id);
        sessionStorage.setItem("user_id", result.user.user_id);
        sessionStorage.setItem("user_nick", result.user.user_nick);
        if (result.user.user_email) sessionStorage.setItem("user_email", result.user.user_email);
        sessionStorage.setItem("is_admin", String(Boolean(result.user.is_admin)));
        loginHandle();
        navigate(result.user.is_admin ? "/Admin/quiz" : "/Quiz", { replace: true });
      } catch (error) {
        console.error(error);
        setMessage("로그인을 완료하지 못했습니다. 로그인 페이지에서 다시 시도해 주세요.");
      }
    };

    finishLogin();
  }, [loginHandle, navigate]);

  return (
    <main className="mx-auto flex min-h-[60vh] w-full max-w-[480px] items-center px-4">
      <section className="w-full rounded-3xl border border-stone-200 bg-white p-8 text-center shadow-sm">
        <p className="text-sm text-(--text-600)">{message}</p>
        {message.includes("못했습니다") && (
          <button
            type="button"
            className="mt-5 rounded-xl bg-(--brand-700) px-5 py-3 text-sm font-semibold text-white"
            onClick={() => navigate("/", { replace: true })}
          >
            로그인으로 돌아가기
          </button>
        )}
      </section>
    </main>
  );
}

export default OAuthCallback;
