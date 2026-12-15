import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { MypageShell } from "../components/MypageShell";

const quizWord = "\uD034\uC988";
const statusInfo = {
  pending: { label: "확인 전", className: "bg-stone-100 text-stone-600" },
  reviewing: { label: "확인 중", className: "bg-amber-100 text-amber-700" },
  completed: { label: "등록 완료", className: "bg-emerald-100 text-emerald-700" },
  rejected: { label: "등록 보류", className: "bg-red-100 text-red-700" },
};
const categoryLabels = { quiz: `유머 ${quizWord}`, knowledge: `상식 ${quizWord}`, horror: "괴담" };
const formatDate = (value) => new Intl.DateTimeFormat("ko-KR", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));

function MyQuizRequests() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("http://localhost:8080/quiz-requests/my", { credentials: "include" })
      .then(async (response) => {
        const result = await response.json();
        if (response.status === 401) { navigate("/"); return null; }
        if (!response.ok) throw new Error(result.message);
        return result;
      })
      .then((result) => { if (result) setItems(result.items || []); })
      .catch((fetchError) => setError(fetchError.message || "요청 내역을 불러오지 못했습니다."))
      .finally(() => setLoading(false));
  }, [navigate]);

  return (
    <MypageShell
      eyebrow="MY REQUESTS"
      title={`요청한 ${quizWord}`}
      description="관리자 확인과 문제 등록 상태를 확인하세요."
      action={<button onClick={() => navigate("/Quiz/request")} className="shrink-0 rounded-2xl bg-white/10 px-4 py-3 text-sm font-bold transition hover:bg-white/15">새 요청 보내기</button>}
    >
      {error && <p className="mb-5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>}
      {loading ? (
        <div className="space-y-4">{[0, 1, 2].map((item) => <div key={item} className="h-44 animate-pulse rounded-3xl bg-white" />)}</div>
      ) : items.length === 0 ? (
        <section className="rounded-[2rem] border border-stone-200 bg-white p-10 text-center"><h2 className="font-bold">아직 요청한 문제가 없어요</h2><p className="mt-2 break-keep text-sm text-(--text-600)">재미있는 문제를 관리자에게 제안해 보세요.</p></section>
      ) : (
        <div className="space-y-4">
          {items.map((item) => {
            const status = statusInfo[item.status] || statusInfo.pending;
            return (
              <article key={item.id} className="rounded-[2rem] border border-stone-200 bg-white p-5 shadow-[0_18px_45px_-38px_rgba(61,38,31,0.5)] sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3"><div><span className="text-xs font-bold text-(--brand-600)">{categoryLabels[item.category]}</span><p className="mt-1 text-xs text-stone-400">{formatDate(item.requested_at)}</p></div><span className={`rounded-full px-3 py-1.5 text-xs font-bold ${status.className}`}>{status.label}</span></div>
                {item.title && <h2 className="mt-5 text-lg font-bold">{item.title}</h2>}
                <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-(--text-900)">{item.question}</p>
                <div className="mt-4 rounded-2xl bg-stone-50 px-4 py-3"><span className="text-[11px] font-bold tracking-wider text-(--brand-500)">정답</span><p className="mt-1 text-sm leading-6 text-(--text-600)">{item.answer}</p></div>
                {item.admin_note && <div className="mt-3 rounded-2xl bg-(--brand-50) px-4 py-3 text-sm text-(--brand-800)"><strong>관리자 메모</strong><p className="mt-1 leading-6">{item.admin_note}</p></div>}
              </article>
            );
          })}
        </div>
      )}
    </MypageShell>
  );
}

export default MyQuizRequests;
