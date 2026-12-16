import React, { useState } from "react";
import Terms from '../components/Terms';
import Register from "../components/Register";
import RegisterEmail from '../components/RegisterEmail';
import RegisterBirth from "../components/RegisterBirth";
import RegisterNickname from "../components/RegisterNickname";
import RegisterprevBtn from "../components/RegisterprevBtn";
import { RegisterProvider } from "../context/RegisterContext";

function RegisterMain() {
  const [flag, setFlag] = useState(0);
  const steps = ["약관 동의", "계정 정보", "이메일 인증", "기본 정보", "프로필 설정"];
  const descriptions = [
    "서비스 이용에 필요한 약관을 확인해 주세요.",
    "로그인에 사용할 아이디와 비밀번호를 만들어 주세요.",
    "안전한 계정 사용을 위해 이메일을 인증해 주세요.",
    "맞춤 콘텐츠 제공을 위한 기본 정보를 입력해 주세요.",
    "마지막으로 서비스에서 사용할 이름을 정해 주세요.",
  ];

  // const [disabled, setDisabled] = useState(true);

  const nextHandle = () => {
    if (flag < 4) {
      setFlag(flag + 1);
    }
  }

  return (
    <RegisterProvider>
      <main className="relative mx-auto min-h-[calc(100vh-7rem)] w-full max-w-[680px] overflow-hidden px-4 pb-32 pt-8 sm:px-6 sm:pt-12">
        <div aria-hidden="true" className="pointer-events-none absolute -right-20 top-8 h-48 w-48 rounded-full bg-(--brand-100) blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -left-20 bottom-24 h-44 w-44 rounded-full bg-amber-100/70 blur-3xl" />
        <section className="relative rounded-[2rem] border border-white/80 bg-white/95 p-5 shadow-[0_24px_70px_-38px_rgba(61,38,31,0.38)] backdrop-blur sm:p-9">
          <div className="flex items-center justify-between">
            <RegisterprevBtn setFlag={setFlag} flag={flag} />
            <span className="rounded-full bg-(--brand-50) px-3 py-1.5 text-xs font-bold text-(--brand-700)">{flag + 1} / {steps.length}</span>
          </div>
          <div className="mt-6 flex gap-2" aria-label={`회원가입 ${flag + 1}단계`}>
            {steps.map((step, index) => (
              <div key={step} className={`h-1.5 flex-1 rounded-full transition-colors ${index <= flag ? "bg-(--brand-600)" : "bg-stone-200"}`} />
            ))}
          </div>
          <header className="mb-8 mt-8">
            <p className="text-xs font-bold tracking-[0.18em] text-(--brand-600)">JOIN POOPTIME</p>
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-(--text-900) sm:text-3xl">{steps[flag]}</h1>
            <p className="mt-2 text-sm leading-6 text-(--text-600)">{descriptions[flag]}</p>
          </header>
          <div className="min-h-[310px]">
        {
          flag === 0 &&
          <Terms nextHandle={nextHandle} />
        }
        {
          flag === 1 &&
          <Register nextHandle={nextHandle} />
        }
        {
          flag === 2 &&
          <RegisterEmail nextHandle={nextHandle} />
        }
        {
          flag === 3 &&
          <RegisterBirth nextHandle={nextHandle} />
        }
        {
          flag === 4 &&
          <RegisterNickname nextHandle={nextHandle} />
        }
          </div>
        </section>
      </main>
    </RegisterProvider>
  );
}

export default RegisterMain;
