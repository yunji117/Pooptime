// 계정 입력
import LoginInput from "../components/LoginInput";
// 계정 찾기
import FindAccount from "../components/FindAccount";
// 간편 로그인
import EasyLogin from "../components/EasyLogin";
//버튼 컴포넌트
import Button from "../components/Button";

import { useNavigate } from "react-router-dom";
import { useState } from 'react'

function Login() {

  // 아이디 작성
  // 비밀번호 작성
  // 로그인 버튼
  // 자동로그인 선택
  const [autoLogin, setAutoLogin] = useState(false)
  // 아이디찾기 / 비밀번호 찾기
  // 간편로그인 3개
  // 회원가입 - 라우터
  const navigate = useNavigate();

  return (
    <main className="mx-auto w-full max-w-[480px] px-4 py-8 sm:px-6">
      <section className="rounded-3xl border border-stone-200/80 bg-white p-6 shadow-[0_20px_60px_-32px_rgba(61,38,31,0.28)] sm:p-9">
        <header className="mb-8 text-center">
          <p className="text-sm font-bold tracking-[0.2em] text-(--brand-600)">POOPTIME</p>
          <h1 className="mt-4 text-2xl font-bold tracking-tight">다시 만나 반가워요</h1>
          <p className="mt-2 text-sm text-(--text-600)">로그인하고 퀴즈를 이어가세요.</p>
        </header>

        <LoginInput autoLogin={autoLogin} />
        <FindAccount setAutoLogin={setAutoLogin} />

        <div className="my-6 flex items-center gap-3 text-xs text-stone-400">
          <span className="h-px flex-1 bg-stone-200" />
          <span>간편 로그인</span>
          <span className="h-px flex-1 bg-stone-200" />
        </div>
        <EasyLogin />

        <div className="my-6 border-t border-stone-100" />
        <Button
          text="로그인 없이 이용하기"
          colorClass="w-full bg-stone-50 font-medium text-(--text-600) hover:bg-(--brand-50) hover:text-(--brand-800)"
          clickEvent={() => navigate("/Quiz")}
        />
        <p className="mt-5 text-center text-sm text-(--text-600)">
          아직 회원이 아니신가요?{" "}
          <button
            type="button"
            className="font-semibold text-(--brand-700) hover:underline"
            onClick={() => navigate("/Register")}
          >
            회원가입
          </button>
        </p>
      </section>
    </main>
  );
}

export default Login;