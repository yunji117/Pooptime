import { useState } from "react";
import { userRegister } from "../context/RegisterContext";

const RegisterBirth = ({ nextHandle }) => {
  const [gender, setGender] = useState("");
  const [birthdate, setBirthdate] = useState("");
  const { updateFormData } = userRegister();

  const handleForward = (event) => {
    event.preventDefault();
    if (birthdate.length !== 8 || Number.isNaN(Number(birthdate))) {
      alert("생년월일을 숫자 8자리로 입력해 주세요.");
      return;
    }
    const formattedBirthdate = `${birthdate.slice(0, 4)}-${birthdate.slice(4, 6)}-${birthdate.slice(6, 8)}`;
    updateFormData("gender", gender);
    updateFormData("birth_date", formattedBirthdate);
    nextHandle();
  };

  return (
    <form className="w-full space-y-6" onSubmit={handleForward}>
      <fieldset>
        <legend className="mb-3 text-sm font-bold">성별</legend>
        <div className="grid grid-cols-2 gap-3">
          {[
            ["M", "남성"],
            ["F", "여성"],
          ].map(([value, label]) => (
            <label key={value} className={`flex cursor-pointer items-center justify-center rounded-xl border px-4 py-3.5 text-sm font-semibold transition ${gender === value ? "border-(--brand-500) bg-(--brand-50) text-(--brand-800) ring-2 ring-(--brand-100)" : "border-stone-200 bg-white text-stone-500 hover:border-(--brand-300)"}`}>
              <input type="radio" name="gender" value={value} checked={gender === value} onChange={(event) => setGender(event.target.value)} className="sr-only" />
              {label}
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label className="mb-2 block text-sm font-bold" htmlFor="register-birthdate">생년월일</label>
        <input id="register-birthdate" type="text" inputMode="numeric" name="birthdate" placeholder="예: 19990101" maxLength="8" className="h-12 w-full rounded-xl border border-stone-200 bg-stone-50 px-4 text-sm outline-none transition placeholder:text-stone-400 focus:border-(--brand-400) focus:bg-white focus:ring-4 focus:ring-(--brand-100)" value={birthdate} onChange={(event) => setBirthdate(event.target.value.replace(/\D/g, "").slice(0, 8))} />
        <p className="mt-2 text-xs text-stone-500">숫자 8자리로 입력해 주세요.</p>
      </div>

      <button type="submit" disabled={!gender || birthdate.length !== 8} className={`w-full rounded-xl px-4 py-3.5 text-sm font-bold transition ${gender && birthdate.length === 8 ? "bg-(--brand-600) text-white shadow-lg shadow-(--brand-200) hover:-translate-y-0.5 hover:bg-(--brand-700)" : "cursor-not-allowed bg-stone-100 text-stone-400"}`}>
        다음 단계
      </button>
    </form>
  );
};

export default RegisterBirth;
