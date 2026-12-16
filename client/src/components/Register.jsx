import Input from "../components/Input.jsx";
import { useEffect, useState } from "react";
import { userRegister } from "../context/RegisterContext.jsx";
import { checkUserId } from "../api/fectchApi.js";

function Register({ nextHandle }) {
  const [user, setUser] = useState("");
  const [pw, setPw] = useState("");
  const [checkPw, setCheckPw] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [showCheckPw, setShowCheckPw] = useState(false);
  const [disabled, setDisabled] = useState(true);
  const [idText, setIdText] = useState("");
  const [pwText, setPwText] = useState("");
  const [pwCheckText, setCheckPwText] = useState("");
  const { updateFormData } = userRegister();

  const userCheck = (event) => {
    const input = event.target.value;
    if (/[^a-zA-Z0-9]/.test(input)) {
      setIdText("아이디에 특수문자는 포함할 수 없습니다.");
      return;
    }
    setUser(input);
  };

  useEffect(() => {
    if (user.length === 0) {
      setIdText("");
      return;
    }
    checkUserId(user).then((data) => {
      if (data.status === 200 || data.status === 400) setIdText(data.data.msg);
    });
  }, [user]);

  const pwCheck = (event) => {
    const value = event.target.value;
    const pattern = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    setPw(value);
    setPwText(pattern.test(value) ? "" : "영문, 숫자, 특수문자를 포함해 8자 이상 입력해 주세요.");
  };

  const samePwCheck = (event) => {
    const value = event.target.value;
    setCheckPw(value);
    setCheckPwText(pw === value ? "비밀번호가 일치합니다." : "비밀번호가 일치하지 않습니다.");
  };

  useEffect(() => {
    setDisabled(!(idText === "사용 가능한 사용자입니다." && pwText === "" && pwCheckText === "비밀번호가 일치합니다."));
  }, [idText, pwText, pwCheckText]);

  const buttonClick = (event) => {
    event.preventDefault();
    updateFormData("user_id", user);
    updateFormData("password", pw);
    nextHandle();
  };

  const fieldClass = "h-12 w-full rounded-xl border border-stone-200 bg-stone-50 px-4 pr-14 text-sm outline-none transition placeholder:text-stone-400 focus:border-(--brand-400) focus:bg-white focus:ring-4 focus:ring-(--brand-100)";

  return (
    <form className="w-full space-y-5" onSubmit={buttonClick}>
      <div>
        <label className="mb-2 block text-sm font-bold" htmlFor="register-user-id">아이디</label>
        <Input id="register-user-id" placeholder="영문과 숫자로 입력해 주세요" className={fieldClass} type="text" name="username" value={user} onChange={userCheck} />
        <p className={`mt-2 text-xs ${idText === "사용 가능한 사용자입니다." ? "text-green-600" : idText ? "text-red-600" : "text-stone-500"}`}>
          {idText || "영문과 숫자만 사용할 수 있어요."}
        </p>
      </div>

      <div>
        <label className="mb-2 block text-sm font-bold" htmlFor="register-password">비밀번호</label>
        <div className="relative">
          <Input id="register-password" placeholder="영문, 숫자, 특수문자 포함 8자 이상" className={fieldClass} type={showPw ? "text" : "password"} name="password" value={pw} onChange={pwCheck} />
          <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-xs font-semibold text-stone-500 hover:bg-stone-100" onClick={() => setShowPw((prev) => !prev)}>{showPw ? "숨김" : "보기"}</button>
        </div>
        <p className={`mt-2 text-xs ${pwText ? "text-red-600" : "text-stone-500"}`}>{pwText || "허용 특수문자: @ $ ! % * ? &"}</p>
      </div>

      <div>
        <label className="mb-2 block text-sm font-bold" htmlFor="register-password-check">비밀번호 확인</label>
        <div className="relative">
          <Input id="register-password-check" placeholder="비밀번호를 한 번 더 입력해 주세요" className={fieldClass} type={showCheckPw ? "text" : "password"} name="passwordCheck" value={checkPw} onChange={samePwCheck} />
          <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-xs font-semibold text-stone-500 hover:bg-stone-100" onClick={() => setShowCheckPw((prev) => !prev)}>{showCheckPw ? "숨김" : "보기"}</button>
        </div>
        {pwCheckText && <p className={`mt-2 text-xs ${pw === checkPw ? "text-green-600" : "text-red-600"}`}>{pwCheckText}</p>}
      </div>

      <button type="submit" disabled={disabled} className={`mt-2 flex w-full justify-center rounded-xl px-4 py-3.5 text-sm font-bold transition ${disabled ? "cursor-not-allowed bg-stone-100 text-stone-400" : "bg-(--brand-600) text-white shadow-lg shadow-(--brand-200) hover:-translate-y-0.5 hover:bg-(--brand-700)"}`}>
        다음 단계
      </button>
    </form>
  );
}

export default Register;
