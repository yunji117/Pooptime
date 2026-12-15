import { useEffect, useState } from "react";
import { userRegister } from "../context/RegisterContext";
import { verifyEmail } from "../api/fectchApi";

function Email({ nextHandle }) {
  const [email, setEmail] = useState("");
  const [isEmailValid, setIsEmailValid] = useState(false);
  const [showEmailError, setShowEmailError] = useState(false);
  const [authCode, setAuthCode] = useState("");
  const [isCodeMatch, setIsCodeMatch] = useState(null);
  const [timer, setTimer] = useState(0);
  const [intervalId, setIntervalId] = useState(null);
  const [isCooldown, setIsCooldown] = useState(false);
  const { updateFormData } = userRegister();

  const validateEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

  useEffect(() => {
    setIsEmailValid(validateEmail(email));
    setShowEmailError(email !== "" && !validateEmail(email));
  }, [email]);

  useEffect(() => () => {
    if (intervalId) clearInterval(intervalId);
  }, [intervalId]);

  const handleSendCode = async () => {
    if (isCooldown) return;
    try {
      const data = await verifyEmail(email);
      if (data.status === 200) alert("인증번호를 전송했습니다.");
      setIsCooldown(true);
      setTimer(60);
      const id = setInterval(() => {
        setTimer((previous) => {
          if (previous <= 1) {
            clearInterval(id);
            setIsCooldown(false);
            return 0;
          }
          return previous - 1;
        });
      }, 1000);
      setIntervalId(id);
    } catch (error) {
      console.error(error);
      alert("인증번호 전송에 실패했습니다.");
    }
  };

  const handleCheckCode = async (event) => {
    const value = event.target.value.replace(/\D/g, "").slice(0, 6);
    setAuthCode(value);
    if (value.length !== 6) {
      setIsCodeMatch(null);
      return;
    }
    try {
      const response = await fetch("http://localhost:8080/email/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ code: value }),
      });
      const data = await response.json();
      setIsCodeMatch(data.success);
    } catch (error) {
      console.error(error);
      alert("인증번호 확인에 실패했습니다.");
    }
  };

  const handleNext = () => {
    if (!isCodeMatch || !nextHandle) return;
    updateFormData("email", email);
    nextHandle();
  };

  return (
    <div className="w-full space-y-5">
      <form className="space-y-2" onSubmit={(event) => event.preventDefault()}>
        <label className="block text-sm font-bold" htmlFor="register-email">이메일</label>
        <div className="flex gap-2">
          <input id="register-email" type="email" placeholder="name@example.com" className="h-12 min-w-0 flex-1 rounded-xl border border-stone-200 bg-stone-50 px-4 text-sm outline-none transition placeholder:text-stone-400 focus:border-(--brand-400) focus:bg-white focus:ring-4 focus:ring-(--brand-100)" value={email} onChange={(event) => setEmail(event.target.value)} />
          <button type="button" onClick={handleSendCode} disabled={!isEmailValid || isCooldown} className={`shrink-0 rounded-xl px-4 text-sm font-bold transition ${isEmailValid && !isCooldown ? "bg-(--brand-600) text-white hover:bg-(--brand-700)" : "cursor-not-allowed bg-stone-100 text-stone-400"}`}>
            {isCooldown ? `${timer}초` : "인증 요청"}
          </button>
        </div>
        {showEmailError ? <p className="text-xs text-red-600">올바른 이메일 형식으로 입력해 주세요.</p> : <p className="text-xs text-stone-500">가입 확인과 계정 보호에 사용됩니다.</p>}
      </form>

      <div className="space-y-2">
        <label className="block text-sm font-bold" htmlFor="register-code">인증번호</label>
        <div className="relative">
          <input id="register-code" type="text" inputMode="numeric" maxLength="6" placeholder="6자리 인증번호" className="h-12 w-full rounded-xl border border-stone-200 bg-stone-50 px-4 pr-16 text-sm tracking-[0.25em] outline-none transition placeholder:tracking-normal placeholder:text-stone-400 focus:border-(--brand-400) focus:bg-white focus:ring-4 focus:ring-(--brand-100)" value={authCode} onChange={handleCheckCode} />
          {timer > 0 && <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-(--brand-600)">{timer}초</span>}
        </div>
        {isCodeMatch === true && <p className="text-xs text-green-600">이메일 인증이 완료되었습니다.</p>}
        {isCodeMatch === false && <p className="text-xs text-red-600">인증번호가 일치하지 않습니다.</p>}
      </div>

      <button type="button" disabled={!isCodeMatch} onClick={handleNext} className={`mt-2 w-full rounded-xl px-4 py-3.5 text-sm font-bold transition ${isCodeMatch ? "bg-(--brand-600) text-white shadow-lg shadow-(--brand-200) hover:-translate-y-0.5 hover:bg-(--brand-700)" : "cursor-not-allowed bg-stone-100 text-stone-400"}`}>
        인증하고 계속하기
      </button>
    </div>
  );
}

export default Email;
