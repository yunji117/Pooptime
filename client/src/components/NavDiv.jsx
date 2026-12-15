import { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { LoginContext } from "../context/loginContext";

const icons = {
  community: (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M8 10h8M8 14h5" strokeLinecap="round" /><path d="M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-7l-4.5 3v-3H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z" strokeLinejoin="round" /></svg>
  ),
  quiz: (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M9.5 9a2.7 2.7 0 1 1 4.8 1.7c-1.3 1.3-2.3 1.7-2.3 3.3" strokeLinecap="round" /><path d="M12 18h.01" strokeLinecap="round" /><circle cx="12" cy="12" r="9" /></svg>
  ),
  account: (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="12" cy="8" r="3.5" /><path d="M5 20c.8-4 3.1-6 7-6s6.2 2 7 6" strokeLinecap="round" /></svg>
  ),
};

function NavDiv({ btnClick, closeNav }) {
  const navigate = useNavigate();
  const { isLogin } = useContext(LoginContext);

  const menuItems = [
    { label: "커뮤니티", icon: icons.community, path: "/Community", angle: "-58deg", counterAngle: "58deg", delay: "0ms", closeDelay: "100ms" },
    { label: "퀴즈", icon: icons.quiz, path: "/Quiz", angle: "0deg", counterAngle: "0deg", delay: "70ms", closeDelay: "50ms" },
    { label: isLogin ? "마이페이지" : "로그인", icon: icons.account, path: isLogin ? "/Mypage" : "/Login", angle: "58deg", counterAngle: "-58deg", delay: "140ms", closeDelay: "0ms" },
  ];

  const moveTo = (path) => {
    closeNav();
    navigate(path);
  };

  return (
    <div className={`absolute bottom-0 left-1/2 h-60 w-full max-w-100 -translate-x-1/2 ${btnClick ? "pointer-events-auto" : "pointer-events-none"}`} aria-hidden={!btnClick}>
      <div className={`arc-menu-halo absolute left-1/2 ${btnClick ? "arc-menu-halo-open" : ""}`} aria-hidden="true">
        <span />
        <span />
      </div>

      {menuItems.map((item) => (
        <div
          key={item.label}
          style={{
            "--arc-angle": item.angle,
            "--arc-counter-angle": item.counterAngle,
            "--arc-delay": item.delay,
            "--arc-close-delay": item.closeDelay,
          }}
          className={`arc-menu-arm absolute left-1/2 z-10 ${btnClick ? "arc-menu-arm-open" : ""}`}
        >
          <button
            type="button"
            tabIndex={btnClick ? 0 : -1}
            onClick={() => moveTo(item.path)}
            className="arc-menu-item flex h-18 w-18 flex-col items-center justify-center gap-1 rounded-full border border-white/90 bg-white text-[10px] font-bold text-(--brand-800) shadow-[0_12px_28px_rgba(61,38,31,0.18)]"
          >
            <span className="text-(--brand-600)">{item.icon}</span>
            <span>{item.label}</span>
          </button>
        </div>
      ))}
    </div>
  );
}

export default NavDiv;
