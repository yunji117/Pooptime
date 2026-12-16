import { useContext, useState } from "react";
import { LoginContext } from "../context/loginContext";
import { Navigate, useNavigate } from "react-router-dom";

const mainMenus = [
  { path: "/Mypage/info", icon: "👤", label: "회원정보", description: "내 계정과 가입 정보를 확인해요" },
  { path: "/Mypage/correct", icon: "✓", label: "내가 맞춘 퀴즈", description: "정답을 맞힌 문제를 다시 확인해요" },
  { path: "/Mypage/quiz-requests", icon: "✦", label: "요청한 퀴즈", description: "보낸 문제와 처리 상태를 확인해요" },
];

const activityMenus = [
  { path: "/Mypage/posts", icon: "✎", label: "내가 쓴 글", description: "커뮤니티에 작성한 글을 관리해요" },
  { path: "/Mypage/viewed", icon: "◷", label: "최근 본 콘텐츠", description: "최근 열람한 게시물을 모아봤어요" },
  { path: "/Mypage/favorite", icon: "♡", label: "즐겨찾기", description: "저장해 둔 콘텐츠를 확인해요" },
  { path: "/Mypage/recommend", icon: "↑", label: "추천한 콘텐츠", description: "내가 추천한 게시물을 확인해요" },
];

const serviceMenus = [
  { path: "/Mypage/support", label: "고객센터" },
  { path: "/Mypage/privacy", label: "개인정보 처리방침" },
];

function ArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="m9 18 6-6-6-6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const poopMessages = [
  "오늘도 시원하게 즐겨봐요!",
  "좋은 퀴즈는 묵히지 말기 💩",
  "웃음 한 덩이 챙겨가세요.",
  "오늘의 운은 아주 황금빛이에요!",
];

function PoopMascot({ mood, animate }) {
  const happy = mood % 2 === 0;
  return (
    <svg viewBox="0 0 132 126" className={`h-full w-full drop-shadow-[0_14px_18px_rgba(35,17,9,0.32)] ${animate ? "poop-pop" : ""}`} aria-hidden="true">
      <defs>
        <linearGradient id="poopGradient" x1="34" y1="16" x2="94" y2="113" gradientUnits="userSpaceOnUse">
          <stop stopColor="#D99058" />
          <stop offset="0.48" stopColor="#9A5737" />
          <stop offset="1" stopColor="#633522" />
        </linearGradient>
        <linearGradient id="poopShine" x1="42" y1="24" x2="75" y2="74" gradientUnits="userSpaceOnUse">
          <stop stopColor="white" stopOpacity=".48" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="M66 8c11 8 12 16 7 24 17-2 27 8 26 20 16 2 25 13 21 26 10 5 14 13 12 23-3 15-17 21-34 21H35C14 122 2 110 4 95c1-10 7-16 16-20-4-15 6-26 22-27-2-10 6-18 17-18-5-8-3-15 7-22Z" fill="url(#poopGradient)" />
      <path d="M55 25c-11 3-13 13-8 21-14 2-20 10-17 19-13 3-18 11-15 20" fill="none" stroke="url(#poopShine)" strokeWidth="9" strokeLinecap="round" />
      <ellipse cx="46" cy="78" rx="6" ry="7" fill="#24140E" />
      <ellipse cx="87" cy="78" rx="6" ry="7" fill="#24140E" />
      <circle cx="44" cy="76" r="2" fill="white" />
      <circle cx="85" cy="76" r="2" fill="white" />
      {happy ? (
        <path d="M51 92c8 9 22 9 30 0" fill="none" stroke="#24140E" strokeWidth="5" strokeLinecap="round" />
      ) : (
        <path d="M54 95c6-5 18-5 24 0" fill="none" stroke="#24140E" strokeWidth="5" strokeLinecap="round" />
      )}
      <ellipse cx="33" cy="91" rx="9" ry="5" fill="#F1A08A" opacity=".48" />
      <ellipse cx="99" cy="91" rx="9" ry="5" fill="#F1A08A" opacity=".48" />
    </svg>
  );
}

function Mypage() {
  const navigate = useNavigate();
  const { logoutHandle } = useContext(LoginContext);
  const nickname = sessionStorage.getItem("user_nick");
  const userId = sessionStorage.getItem("id");
  const isAdmin = sessionStorage.getItem("is_admin") === "true";
  const [poopMood, setPoopMood] = useState(0);
  const [poopAnimating, setPoopAnimating] = useState(false);

  if (!userId || !nickname) return <Navigate to="/Login" replace />;

  const changePoopMood = () => {
    setPoopMood((current) => (current + 1) % poopMessages.length);
    setPoopAnimating(false);
    requestAnimationFrame(() => setPoopAnimating(true));
  };

  const renderMenu = (menu) => (
    <button
      key={menu.path}
      type="button"
      onClick={() => navigate(menu.path)}
      className="group flex w-full items-center gap-3 rounded-3xl border border-stone-200 bg-white p-4 text-left shadow-[0_18px_45px_-42px_rgba(61,38,31,0.55)] transition hover:-translate-y-0.5 hover:border-(--brand-200)"
    >
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-(--brand-50) text-lg font-bold text-(--brand-700)">{menu.icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-bold text-(--text-900)">{menu.label}</span>
        <span className="mt-1 block break-keep text-xs leading-5 text-(--text-600)">{menu.description}</span>
      </span>
      <span className="text-stone-300 transition group-hover:translate-x-0.5 group-hover:text-(--brand-600)"><ArrowIcon /></span>
    </button>
  );

  return (
    <main className="relative mx-auto w-full max-w-3xl pb-10">
      <div aria-hidden="true" className="pointer-events-none absolute -right-16 top-12 h-48 w-48 rounded-full bg-(--brand-100) blur-3xl" />
      <button type="button" onClick={() => navigate("/Quiz")} className="relative mb-5 inline-flex items-center gap-1 rounded-full bg-white px-3 py-2 text-sm font-semibold text-(--text-600) shadow-sm">← 퀴즈로 돌아가기</button>

      <section className="poop-hero relative overflow-hidden rounded-[2.25rem] border border-white/10 bg-[#342019] px-5 pb-5 pt-6 text-white shadow-[0_30px_70px_-42px_rgba(61,38,31,0.95)] sm:px-8 sm:pb-7 sm:pt-8">
        <div aria-hidden="true" className="poop-orbit absolute -right-12 -top-16 h-52 w-52 rounded-full border border-dashed border-[#f3c794]/20" />
        <div aria-hidden="true" className="absolute -left-10 top-20 h-32 w-32 rounded-full bg-[#9e613e]/20 blur-2xl" />
        <span aria-hidden="true" className="poop-sparkle absolute right-[32%] top-8 text-lg text-[#ffd49d]">✦</span>
        <span aria-hidden="true" className="poop-sparkle-delay absolute right-8 top-20 text-xs text-[#ffd49d]">✦</span>

        <div className="relative grid items-center gap-4 sm:grid-cols-[1fr_150px] sm:gap-6">
          <div className="order-2 min-w-0 sm:order-1">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[10px] font-bold tracking-[0.2em] text-[#efbd88]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#f2a75d] shadow-[0_0_10px_#f2a75d]" />
              {isAdmin ? "ADMIN POOPORT" : "POOPORT ACTIVE"}
            </div>
            <h1 className="mt-4 break-keep text-[1.7rem] font-black leading-tight tracking-[-0.04em] sm:text-4xl">
              {nickname}님의<br /><span className="bg-gradient-to-r from-[#ffd39e] to-[#d9925b] bg-clip-text text-transparent">오늘도 황금빛</span>
            </h1>
            <p className="mt-3 break-keep text-sm leading-6 text-white/55">똥 캐릭터를 콕 눌러 오늘의 한마디를 받아보세요.</p>
          </div>

          <button type="button" onClick={changePoopMood} className="group order-1 mx-auto h-30 w-32 touch-manipulation transition hover:scale-105 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#edb77a]/35 sm:order-2 sm:h-36 sm:w-38" aria-label="똥 캐릭터 눌러 한마디 바꾸기">
            <PoopMascot mood={poopMood} animate={poopAnimating} />
          </button>
        </div>

        <div className="toilet-ticket relative mt-5 flex min-h-16 items-center gap-3 overflow-hidden rounded-2xl bg-[#fff8eb] px-5 py-3 text-[#4a2c20] shadow-[inset_0_0_0_1px_rgba(111,68,42,0.08)] sm:mt-6">
          <span className="shrink-0 text-xl" aria-hidden="true">🧻</span>
          <div className="min-w-0 flex-1"><p className="text-[9px] font-black tracking-[0.2em] text-[#a36d4d]">TODAY'S POOP NOTE</p><p key={poopMood} className="poop-note mt-1 break-keep text-sm font-extrabold">{poopMessages[poopMood]}</p></div>
          <span className="shrink-0 rounded-full border border-[#d9b897] px-2 py-1 text-[9px] font-black text-[#a36d4d]">#{String(poopMood + 1).padStart(2, "0")}</span>
        </div>

        <div className="poop-water absolute inset-x-0 bottom-0 h-1.5 bg-gradient-to-r from-[#86b9bd]/40 via-[#c1ece5]/70 to-[#86b9bd]/40" />
      </section>

      {isAdmin && (
        <section className="mt-5">
          <p className="mb-3 px-1 text-xs font-bold tracking-[0.12em] text-(--brand-600)">ADMIN TOOLS</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <button type="button" onClick={() => navigate("/Admin/quiz")} className="rounded-3xl bg-(--brand-800) p-5 text-left text-white transition hover:-translate-y-0.5 hover:bg-(--brand-700)"><span className="text-xs text-white/55">콘텐츠 관리</span><strong className="mt-1 block">퀴즈 수정하기 →</strong></button>
            <button type="button" onClick={() => navigate("/Admin/quiz-requests")} className="rounded-3xl bg-(--brand-600) p-5 text-left text-white transition hover:-translate-y-0.5 hover:bg-(--brand-700)"><span className="text-xs text-white/65">사용자 요청</span><strong className="mt-1 block">요청 받은 퀴즈 →</strong></button>
          </div>
        </section>
      )}

      <section className="mt-7">
        <h2 className="mb-3 px-1 text-sm font-bold">내 계정</h2>
        <div className="grid gap-3 sm:grid-cols-2">{mainMenus.map(renderMenu)}</div>
      </section>

      <section className="mt-7">
        <h2 className="mb-3 px-1 text-sm font-bold">나의 활동</h2>
        <div className="grid gap-3 sm:grid-cols-2">{activityMenus.map(renderMenu)}</div>
      </section>

      <section className="mt-7 overflow-hidden rounded-3xl border border-stone-200 bg-white">
        {serviceMenus.map((menu, index) => (
          <button key={menu.path} type="button" onClick={() => navigate(menu.path)} className={`group flex w-full items-center justify-between px-5 py-4 text-left text-sm font-semibold transition hover:bg-(--brand-50) ${index > 0 ? "border-t border-stone-100" : ""}`}>
            {menu.label}<span className="text-stone-300 group-hover:text-(--brand-600)"><ArrowIcon /></span>
          </button>
        ))}
      </section>

      <button type="button" className="mx-auto mt-7 block rounded-xl px-4 py-2 text-xs font-semibold text-stone-400 transition hover:bg-white hover:text-(--brand-700)" onClick={logoutHandle}>로그아웃</button>
    </main>
  );
}

export default Mypage;
