import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

const quizWord = "\uD034\uC988";
const statusInfo = {
  pending: { label: "확인 전", className: "bg-stone-100 text-stone-600" },
  reviewing: { label: "확인 중", className: "bg-amber-100 text-amber-700" },
  completed: { label: "등록 완료", className: "bg-emerald-100 text-emerald-700" },
  rejected: { label: "등록 보류", className: "bg-red-100 text-red-700" },
};
const categoryLabels = { quiz: `유머 ${quizWord}`, knowledge: `상식 ${quizWord}`, horror: "괴담" };
const formatDate = (value) => new Intl.DateTimeFormat("ko-KR", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));

function AdminQuizRequests() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState("all");
  const [notes, setNotes] = useState({});
  const [loading, setLoading] = useState(true);
  const [workingId, setWorkingId] = useState(null);
  const [error, setError] = useState("");

  const fetchItems = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("http://localhost:8080/quiz-requests/admin", { credentials: "include" });
      const result = await response.json();
      if (response.status === 401 || response.status === 403) { navigate("/"); return; }
      if (!response.ok) throw new Error(result.message);
      setItems(result.items || []);
      setNotes(Object.fromEntries((result.items || []).map((item) => [item.id, item.admin_note || ""])));
    } catch (fetchError) {
      setError(fetchError.message || "요청 목록을 불러오지 못했습니다.");
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchItems(); }, []);

  const visibleItems = useMemo(() => filter === "all" ? items : items.filter((item) => item.status === filter), [filter, items]);
  const pendingCount = items.filter((item) => item.status === "pending").length;

  const changeStatus = async (item, status) => {
    setWorkingId(item.id);
    setError("");
    try {
      const response = await fetch(`http://localhost:8080/quiz-requests/admin/${item.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ status, admin_note: notes[item.id] || "" }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message);
      await fetchItems();
    } catch (updateError) {
      setError(updateError.message || "상태를 변경하지 못했습니다.");
    } finally { setWorkingId(null); }
  };

  const registerItem = async (item) => {
    if (!window.confirm(`이 요청을 실제 ${categoryLabels[item.category]}로 등록할까요?`)) return;
    setWorkingId(item.id);
    setError("");
    try {
      const response = await fetch(`http://localhost:8080/quiz-requests/admin/${item.id}/register`, { method: "POST", credentials: "include" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message);
      await fetchItems();
    } catch (registerError) {
      setError(registerError.message || "문제를 등록하지 못했습니다.");
    } finally { setWorkingId(null); }
  };

  return (
    <main className="mx-auto w-full max-w-5xl py-6">
      <button onClick={() => navigate("/Mypage")} className="mb-5 text-sm font-semibold text-(--text-600)">← 마이페이지</button>
      <header className="rounded-[2rem] bg-(--brand-900) p-7 text-white sm:p-9">
        <p className="text-xs font-bold tracking-[0.2em] text-(--brand-300)">REQUEST INBOX</p>
        <div className="mt-3 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between"><div><h1 className="text-3xl font-bold">요청 받은 {quizWord}</h1><p className="mt-3 text-sm text-white/65">이용자가 보낸 문제를 검토하고 실제 콘텐츠로 등록하세요.</p></div><div className="rounded-2xl bg-white/10 px-5 py-3"><span className="text-xs text-white/60">새 요청</span><strong className="ml-2 text-xl">{pendingCount}</strong></div></div>
      </header>

      <div className="mt-6 flex gap-2 overflow-x-auto rounded-2xl border border-stone-200 bg-white p-2">
        {[{ key: "all", label: "전체" }, ...Object.entries(statusInfo).map(([key, value]) => ({ key, label: value.label }))].map((option) => <button key={option.key} onClick={() => setFilter(option.key)} className={`whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-bold transition ${filter === option.key ? "bg-(--brand-700) text-white" : "text-(--text-600) hover:bg-(--brand-50)"}`}>{option.label}</button>)}
      </div>

      {error && <p className="mt-5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>}
      {loading ? <div className="mt-6 space-y-4">{[0, 1, 2].map((item) => <div key={item} className="h-64 animate-pulse rounded-3xl bg-white" />)}</div> : visibleItems.length === 0 ? <div className="mt-6 rounded-3xl border border-stone-200 bg-white p-12 text-center text-sm text-(--text-600)">해당하는 요청이 없습니다.</div> : (
        <div className="mt-6 space-y-5">
          {visibleItems.map((item) => {
            const status = statusInfo[item.status] || statusInfo.pending;
            return (
              <article key={item.id} className="rounded-[2rem] border border-stone-200 bg-white p-5 shadow-[0_18px_50px_-40px_rgba(61,38,31,0.5)] sm:p-7">
                <div className="flex flex-wrap items-start justify-between gap-4"><div><div className="flex flex-wrap items-center gap-2"><span className="rounded-lg bg-(--brand-100) px-2.5 py-1 text-xs font-bold text-(--brand-700)">{categoryLabels[item.category]}</span><span className={`rounded-full px-3 py-1 text-xs font-bold ${status.className}`}>{status.label}</span></div><p className="mt-3 text-sm font-bold">{item.user_nick} <span className="font-normal text-stone-400">({item.user_id})</span></p><p className="mt-1 text-xs text-stone-400">{formatDate(item.requested_at)}</p></div><span className="text-xs font-bold text-stone-300">#{item.id}</span></div>
                {item.title && <h2 className="mt-5 text-xl font-bold">{item.title}</h2>}
                <p className="mt-5 whitespace-pre-wrap text-sm leading-7">{item.question}</p>
                <div className="mt-4 rounded-2xl bg-stone-50 px-4 py-3"><span className="text-[11px] font-bold tracking-wider text-(--brand-500)">정답</span><p className="mt-1 text-sm leading-6 text-(--text-600)">{item.answer}</p></div>
                <textarea className="mt-4 min-h-20 w-full resize-y rounded-2xl border border-stone-200 px-4 py-3 text-sm outline-none focus:border-(--brand-400) focus:ring-4 focus:ring-(--brand-100)" placeholder="이용자에게 보여줄 관리자 메모 (선택)" value={notes[item.id] || ""} onChange={(e) => setNotes((prev) => ({ ...prev, [item.id]: e.target.value }))} />
                <div className="mt-4 flex flex-wrap justify-end gap-2">
                  {item.status !== "completed" && <><button disabled={workingId === item.id} onClick={() => changeStatus(item, "reviewing")} className="rounded-xl bg-amber-100 px-4 py-2.5 text-sm font-bold text-amber-700 disabled:opacity-50">확인 중으로</button><button disabled={workingId === item.id} onClick={() => changeStatus(item, "rejected")} className="rounded-xl bg-red-50 px-4 py-2.5 text-sm font-bold text-red-600 disabled:opacity-50">등록 보류</button><button disabled={workingId === item.id} onClick={() => registerItem(item)} className="rounded-xl bg-(--brand-700) px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50">{workingId === item.id ? "처리 중..." : `실제 ${quizWord}로 등록`}</button></>}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}

export default AdminQuizRequests;
