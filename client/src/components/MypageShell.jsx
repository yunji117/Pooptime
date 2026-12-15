import { useNavigate } from "react-router-dom";

function BackIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="m15 18-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function MypageShell({ eyebrow = "MY POOPTIME", title, description, action, children }) {
  const navigate = useNavigate();

  return (
    <main className="relative mx-auto w-full max-w-3xl pb-10">
      <div aria-hidden="true" className="pointer-events-none absolute -right-16 top-8 h-40 w-40 rounded-full bg-(--brand-100) blur-3xl" />
      <button
        type="button"
        onClick={() => navigate("/Mypage")}
        className="relative mb-5 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-2 text-sm font-semibold text-(--text-600) shadow-sm transition hover:-translate-x-0.5 hover:text-(--brand-700)"
      >
        <BackIcon />
        마이페이지
      </button>

      <header className="relative overflow-hidden rounded-[2rem] bg-(--brand-900) p-6 text-white shadow-[0_24px_60px_-38px_rgba(61,38,31,0.9)] sm:p-8">
        <div aria-hidden="true" className="absolute -right-12 -top-16 h-44 w-44 rounded-full border border-white/10" />
        <div aria-hidden="true" className="absolute -right-4 -top-4 h-28 w-28 rounded-full bg-white/5" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-bold tracking-[0.2em] text-(--brand-300)">{eyebrow}</p>
            <h1 className="mt-3 break-keep text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
            {description && <p className="mt-2 break-keep text-sm leading-6 text-white/65">{description}</p>}
          </div>
          {action}
        </div>
      </header>

      <div className="relative mt-5">{children}</div>
    </main>
  );
}

export function MypageState({ loading, emptyTitle, emptyDescription, children }) {
  if (loading) {
    return (
      <div className="space-y-3" aria-label="불러오는 중">
        {[0, 1, 2].map((item) => <div key={item} className="h-28 animate-pulse rounded-3xl bg-white" />)}
      </div>
    );
  }

  if (!children) {
    return (
      <section className="rounded-[2rem] border border-stone-200 bg-white px-6 py-12 text-center shadow-[0_18px_45px_-42px_rgba(61,38,31,0.5)]">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-(--brand-50) text-xl">·</div>
        <h2 className="mt-4 font-bold text-(--text-900)">{emptyTitle}</h2>
        {emptyDescription && <p className="mt-2 break-keep text-sm leading-6 text-(--text-600)">{emptyDescription}</p>}
      </section>
    );
  }

  return children;
}

export function ContentListItem({ title, meta, onClick, onRemove, removeLabel = "삭제" }) {
  return (
    <article className="group flex items-center gap-3 rounded-3xl border border-stone-200 bg-white p-4 shadow-[0_18px_45px_-42px_rgba(61,38,31,0.55)] transition hover:-translate-y-0.5 hover:border-(--brand-200) sm:p-5">
      <button type="button" onClick={onClick} className="min-w-0 flex-1 text-left">
        <h2 className="truncate text-sm font-bold text-(--text-900) sm:text-base">{title}</h2>
        {meta && <p className="mt-1.5 break-keep text-xs leading-5 text-(--text-600)">{meta}</p>}
      </button>
      {onRemove && (
        <button type="button" onClick={onRemove} className="shrink-0 rounded-xl bg-stone-100 px-3 py-2 text-xs font-bold text-stone-500 transition hover:bg-red-50 hover:text-red-600">
          {removeLabel}
        </button>
      )}
    </article>
  );
}
