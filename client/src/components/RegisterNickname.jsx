import { useEffect, useState } from "react";
import { checkUserNick, fetchRegister } from "../api/fectchApi.js";
import { useNavigate } from "react-router-dom";
import { userRegister } from "../context/RegisterContext.jsx";

const RegisterNickname = () => {
  const navigate = useNavigate();
  const { formData, updateFormData } = userRegister();
  const [nickname, setNickname] = useState("");
  const [isNickMatch, setIsNickMatch] = useState(null);
  const [nickError, setNickError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!isNickMatch || isSubmitting) return;
    setIsSubmitting(true);
    try {
      await fetchRegister({ ...formData, user_nick: nickname });
      alert("회원가입이 완료되었습니다.");
      navigate("/login");
    } catch (error) {
      console.error("유저 등록 에러", error);
      alert("회원가입을 완료하지 못했습니다. 다시 시도해 주세요.");
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    if (nickname.length < 2) {
      setIsNickMatch(null);
      setNickError("");
      return;
    }
    if (!/^[a-zA-Z0-9가-힣]+$/.test(nickname)) {
      setIsNickMatch(false);
      setNickError("한글, 영문, 숫자만 사용할 수 있습니다.");
      return;
    }
    checkUserNick(nickname).then((data) => {
      const available = data.status === 200;
      setIsNickMatch(available);
      setNickError(data.data.msg);
      if (available) updateFormData("user_nick", nickname);
    });
  }, [nickname]);

  return (
    <form className="w-full" onSubmit={handleSubmit}>
      <label className="mb-2 block text-sm font-bold" htmlFor="register-nickname">닉네임</label>
      <input id="register-nickname" type="text" name="nickname" value={nickname} onChange={(event) => setNickname(event.target.value)} placeholder="서비스에서 사용할 이름" maxLength="8" className="h-12 w-full rounded-xl border border-stone-200 bg-stone-50 px-4 text-sm outline-none transition placeholder:text-stone-400 focus:border-(--brand-400) focus:bg-white focus:ring-4 focus:ring-(--brand-100)" />
      {nickError ? <p className={`mt-2 text-xs ${isNickMatch ? "text-green-600" : "text-red-600"}`}>{nickError}</p> : <p className="mt-2 text-xs text-stone-500">한글, 영문, 숫자로 2~8자까지 사용할 수 있어요.</p>}

      <div className="mt-7 rounded-2xl bg-(--brand-50) p-4">
        <p className="text-xs font-bold text-(--brand-700)">가입 준비 완료</p>
        <p className="mt-1 text-sm leading-6 text-(--text-600)">닉네임 중복 확인이 완료되면 Pooptime을 바로 시작할 수 있어요.</p>
      </div>

      <button type="submit" disabled={!isNickMatch || isSubmitting} className={`mt-5 w-full rounded-xl px-4 py-3.5 text-sm font-bold transition ${isNickMatch && !isSubmitting ? "bg-(--brand-600) text-white shadow-lg shadow-(--brand-200) hover:-translate-y-0.5 hover:bg-(--brand-700)" : "cursor-not-allowed bg-stone-100 text-stone-400"}`}>
        {isSubmitting ? "가입 처리 중..." : "가입 완료"}
      </button>
    </form>
  );
};

export default RegisterNickname;
