import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

const tabs = [
  { key: "quiz", label: "유머 \uD034\uC988", shortLabel: "\uD034\uC988", icon: "Q" },
  { key: "knowledge", label: "상식 \uD034\uC988", shortLabel: "상식", icon: "K" },
  { key: "horror", label: "괴담 콘텐츠", shortLabel: "괴담", icon: "H" },
];

const endpoints = {
  quiz: "http://localhost:8080/quiz",
  knowledge: "http://localhost:8080/knowledge",
  horror: "http://localhost:8080/horror",
};

const listEndpoints = {
  quiz: `${endpoints.quiz}/database`,
  knowledge: endpoints.knowledge,
  horror: `${endpoints.horror}/database`,
};

const difficultyOptions = [
  { value: "easy", label: "Easy", description: "가벼운 문제" },
  { value: "medium", label: "Medium", description: "보통 난이도" },
  { value: "hard", label: "Hard", description: "도전적인 문제" },
];

const emptyForm = { question: "", answer: "", title: "", problem: "", difficulty: "easy" };
const inputClass = "w-full rounded-2xl border border-stone-200 bg-white px-4 py-3.5 text-sm text-(--text-900) outline-none transition placeholder:text-stone-400 focus:border-(--brand-400) focus:ring-4 focus:ring-(--brand-100)";

function Icon({ name, className = "h-5 w-5" }) {
  const paths = {
    plus: "M12 5v14M5 12h14",
    list: "M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01",
    search: "m21 21-4.35-4.35m2.35-5.65a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z",
    refresh: "M20 11a8.1 8.1 0 0 0-15.5-2M4 4v5h5m-5 4a8.1 8.1 0 0 0 15.5 2M20 20v-5h-5",
    edit: "M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z",
    trash: "M3 6h18M8 6V4h8v2m-9 0 1 14h8l1-14M10 11v5M14 11v5",
    check: "m5 12 4 4L19 6",
    close: "M6 6l12 12M18 6 6 18",
    arrow: "m9 18 6-6-6-6",
  };
  return <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d={paths[name]} /></svg>;
}

function Field({ label, hint, children }) {
  return (
    <label className="block">
      <span className="mb-2 flex items-center justify-between gap-3 text-sm font-semibold text-(--text-900)">{label}{hint && <span className="text-xs font-normal text-stone-400">{hint}</span>}</span>
      {children}
    </label>
  );
}

function AdminQuiz() {
  const navigate = useNavigate();
  const [tab, setTab] = useState("quiz");
  const [view, setView] = useState("list");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [savingId, setSavingId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [drafts, setDrafts] = useState({});
  const activeTab = tabs.find((item) => item.key === tab);

  const fetchItems = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(listEndpoints[tab]);
      if (!response.ok) throw new Error("목록을 불러오지 못했습니다.");
      const data = await response.json();
      setItems(Array.isArray(data) ? data : []);
      setEditingId(null);
      setDrafts({});
    } catch (fetchError) {
      console.error("목록 조회 실패", fetchError);
      setItems([]);
      setError(fetchError.message || "목록을 불러오지 못했습니다.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchItems(); }, [tab]);

  const visibleItems = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    if (!keyword) return items;
    return items.filter((item) => [item.title, item.question, item.problem, item.answer].filter(Boolean).some((value) => value.toLowerCase().includes(keyword)));
  }, [items, search]);

  const createItem = async () => {
    setError("");
    const isValid = tab === "horror" ? form.title.trim() && form.problem.trim() && form.answer.trim() : form.question.trim() && form.answer.trim();
    if (!isValid) { setError("필수 항목을 모두 입력해주세요."); return; }
    setSubmitting(true);
    try {
      const payload = tab === "horror"
        ? { title: form.title.trim(), problem: form.problem.trim(), answer: form.answer.trim() }
        : tab === "knowledge"
          ? { question: form.question.trim(), answer: form.answer.trim(), difficulty: form.difficulty }
          : { question: form.question.trim(), answer: form.answer.trim() };
      const response = await fetch(endpoints[tab], { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify(payload) });
      if (response.status === 401 || response.status === 403) { navigate("/Admin/login"); return; }
      if (!response.ok) throw new Error("등록에 실패했습니다.");
      setForm(emptyForm);
      setView("list");
      await fetchItems();
    } catch (createError) {
      console.error("등록 실패", createError);
      setError(createError.message || "등록에 실패했습니다.");
    } finally { setSubmitting(false); }
  };

  const beginEdit = (item) => {
    if (!item.id) { setError("DB 데이터를 불러온 후 수정할 수 있습니다."); return; }
    const draft = tab === "horror"
      ? { title: item.title || "", problem: item.problem || "", answer: item.answer || "" }
      : tab === "knowledge"
        ? { question: item.question || "", answer: item.answer || "", difficulty: item.difficulty || "easy" }
        : { question: item.question || "", answer: item.answer || "" };
    setDrafts((prev) => ({ ...prev, [item.id]: draft }));
    setEditingId(item.id);
    setError("");
  };

  const updateItem = async (itemId) => {
    const draft = drafts[itemId];
    if (!draft) return;
    setSavingId(itemId);
    setError("");
    try {
      const response = await fetch(`${endpoints[tab]}/${itemId}`, { method: "PUT", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify(draft) });
      if (response.status === 401 || response.status === 403) { navigate("/Admin/login"); return; }
      if (!response.ok) throw new Error("수정에 실패했습니다.");
      await fetchItems();
    } catch (updateError) {
      console.error("수정 실패", updateError);
      setError(updateError.message || "수정에 실패했습니다.");
    } finally { setSavingId(null); }
  };

  const deleteItem = async (item) => {
    if (!item.id || !window.confirm("이 항목을 삭제할까요? 삭제한 데이터는 복구할 수 없습니다.")) return;
    setError("");
    try {
      const response = await fetch(`${endpoints[tab]}/${item.id}`, { method: "DELETE", credentials: "include" });
      if (response.status === 401 || response.status === 403) { navigate("/Admin/login"); return; }
      if (!response.ok) throw new Error("삭제에 실패했습니다.");
      await fetchItems();
    } catch (deleteError) {
      console.error("삭제 실패", deleteError);
      setError(deleteError.message || "삭제에 실패했습니다.");
    }
  };

  const renderCreateFields = () => {
    if (tab === "horror") return (
      <>
        <Field label="콘텐츠 제목" hint={`${form.title.length}/80`}><input className={inputClass} maxLength={80} placeholder="한눈에 들어오는 제목을 입력해주세요" value={form.title} onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))} /></Field>
        <Field label="괴담 이야기" hint="줄바꿈 가능"><textarea className={`${inputClass} min-h-48 resize-y leading-7`} placeholder="상황과 단서가 잘 드러나도록 이야기를 입력해주세요" value={form.problem} onChange={(e) => setForm((prev) => ({ ...prev, problem: e.target.value }))} /></Field>
        <Field label="정답과 해설"><textarea className={`${inputClass} min-h-28 resize-y leading-6`} placeholder="반전과 이유를 자세히 적어주세요" value={form.answer} onChange={(e) => setForm((prev) => ({ ...prev, answer: e.target.value }))} /></Field>
      </>
    );
    return (
      <>
        <Field label="문제" hint="줄바꿈 가능"><textarea className={`${inputClass} min-h-40 resize-y text-base leading-7`} placeholder="사용자에게 보여줄 문제를 입력해주세요" value={form.question} onChange={(e) => setForm((prev) => ({ ...prev, question: e.target.value }))} /></Field>
        <Field label="정답"><input className={inputClass} placeholder="정확한 정답을 입력해주세요" value={form.answer} onChange={(e) => setForm((prev) => ({ ...prev, answer: e.target.value }))} /></Field>
        {tab === "knowledge" && <Field label="난이도"><div className="grid gap-2 sm:grid-cols-3">{difficultyOptions.map((option) => <button key={option.value} type="button" onClick={() => setForm((prev) => ({ ...prev, difficulty: option.value }))} className={`rounded-2xl border p-3 text-left transition ${form.difficulty === option.value ? "border-(--brand-500) bg-(--brand-50) ring-2 ring-(--brand-100)" : "border-stone-200 bg-white hover:border-(--brand-300)"}`}><span className="block text-sm font-semibold">{option.label}</span><span className="mt-1 block text-xs text-(--text-600)">{option.description}</span></button>)}</div></Field>}
      </>
    );
  };

  const renderEditFields = (item) => {
    const draft = drafts[item.id];
    if (!draft) return null;
    return (
      <div className="space-y-3">
        {tab === "horror" && <input className={inputClass} value={draft.title} onChange={(e) => setDrafts((prev) => ({ ...prev, [item.id]: { ...draft, title: e.target.value } }))} />}
        <textarea className={`${inputClass} min-h-28 resize-y leading-6`} value={tab === "horror" ? draft.problem : draft.question} onChange={(e) => setDrafts((prev) => ({ ...prev, [item.id]: { ...draft, [tab === "horror" ? "problem" : "question"]: e.target.value } }))} />
        <input className={inputClass} value={draft.answer} onChange={(e) => setDrafts((prev) => ({ ...prev, [item.id]: { ...draft, answer: e.target.value } }))} />
        {tab === "knowledge" && <select className={inputClass} value={draft.difficulty} onChange={(e) => setDrafts((prev) => ({ ...prev, [item.id]: { ...draft, difficulty: e.target.value } }))}>{difficultyOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select>}
      </div>
    );
  };

  return (
    <main className="mx-auto w-full max-w-6xl">
      <header className="relative overflow-hidden rounded-[2rem] bg-(--brand-900) px-6 py-8 text-white shadow-[0_24px_70px_-35px_rgba(61,38,31,0.8)] sm:px-10 sm:py-10">
        <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-(--brand-500)/30 blur-3xl" />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div><p className="text-xs font-bold tracking-[0.24em] text-(--brand-300)">POOPTIME STUDIO</p><h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">콘텐츠 스튜디오</h1><p className="mt-3 max-w-xl text-sm leading-6 text-white/65">{`\uD034\uC988와 괴담을 만들고, 다듬고, 발행하는 관리자 작업 공간입니다.`}</p></div>
          <div className="flex items-center gap-3"><div className="rounded-2xl border border-white/10 bg-white/10 px-4 py-3 backdrop-blur"><span className="block text-xs text-white/55">현재 카테고리</span><strong className="mt-1 block text-lg">{items.length.toLocaleString()}개</strong></div><button type="button" onClick={() => navigate("/Admin/support")} className="rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-sm font-medium text-white/80 transition hover:bg-white/15">문의 관리</button></div>
        </div>
      </header>

      <section className="mt-6 rounded-[2rem] border border-stone-200/80 bg-white p-3 shadow-[0_20px_60px_-42px_rgba(61,38,31,0.45)] sm:p-4"><div className="grid grid-cols-3 gap-2">{tabs.map((tabItem) => <button key={tabItem.key} type="button" onClick={() => { setTab(tabItem.key); setView("list"); setSearch(""); }} className={`flex items-center justify-center gap-2 rounded-2xl px-3 py-3.5 text-sm font-semibold transition sm:justify-start sm:px-5 ${tab === tabItem.key ? "bg-(--brand-600) text-white shadow-lg shadow-(--brand-200)" : "text-(--text-600) hover:bg-(--brand-50) hover:text-(--brand-800)"}`}><span className={`flex h-7 w-7 items-center justify-center rounded-lg text-xs font-black ${tab === tabItem.key ? "bg-white/15" : "bg-(--brand-100) text-(--brand-700)"}`}>{tabItem.icon}</span><span className="hidden sm:inline">{tabItem.label}</span><span className="sm:hidden">{tabItem.shortLabel}</span></button>)}</div></section>

      <section className="mt-6 overflow-hidden rounded-[2rem] border border-stone-200/80 bg-white shadow-[0_20px_60px_-42px_rgba(61,38,31,0.45)]">
        <div className="flex flex-col gap-4 border-b border-stone-100 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"><div><p className="text-xs font-bold tracking-[0.16em] text-(--brand-600)">{activeTab.label.toUpperCase()}</p><h2 className="mt-1 text-xl font-bold">{view === "create" ? `새 ${activeTab.shortLabel} 만들기` : `${activeTab.shortLabel} 라이브러리`}</h2></div><div className="grid grid-cols-2 rounded-2xl bg-stone-100 p-1"><button type="button" onClick={() => setView("list")} className={`flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${view === "list" ? "bg-white text-(--text-900) shadow-sm" : "text-stone-500"}`}><Icon name="list" className="h-4 w-4" />목록</button><button type="button" onClick={() => { setView("create"); setError(""); }} className={`flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${view === "create" ? "bg-(--brand-600) text-white shadow-sm" : "text-stone-500"}`}><Icon name="plus" className="h-4 w-4" />새로 등록</button></div></div>
        {error && <div role="alert" className="mx-5 mt-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:mx-6">{error}</div>}

        {view === "create" ? (
          <div className="grid gap-8 p-5 sm:p-8 lg:grid-cols-[minmax(0,1fr)_280px]"><div className="space-y-6">{renderCreateFields()}</div><aside className="h-fit rounded-3xl bg-(--brand-50) p-5 lg:sticky lg:top-6"><span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-(--brand-600) font-black text-white">{activeTab.icon}</span><h3 className="mt-5 text-lg font-bold">등록 전 체크</h3><ul className="mt-4 space-y-3 text-sm leading-6 text-(--text-600)"><li className="flex gap-2"><Icon name="check" className="mt-1 h-4 w-4 shrink-0 text-(--brand-600)" />문장이 쉽게 읽히는지 확인해주세요.</li><li className="flex gap-2"><Icon name="check" className="mt-1 h-4 w-4 shrink-0 text-(--brand-600)" />정답의 띄어쓰기와 표기를 확인해주세요.</li><li className="flex gap-2"><Icon name="check" className="mt-1 h-4 w-4 shrink-0 text-(--brand-600)" />등록 후에도 목록에서 수정할 수 있어요.</li></ul><button type="button" disabled={submitting} onClick={createItem} className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-(--brand-700) px-4 py-3.5 text-sm font-bold text-white shadow-lg shadow-(--brand-200) transition hover:bg-(--brand-800) disabled:cursor-wait disabled:opacity-60">{submitting ? "등록 중..." : "콘텐츠 등록하기"}<Icon name="arrow" className="h-4 w-4" /></button></aside></div>
        ) : (
          <div className="p-5 sm:p-6"><div className="flex flex-col gap-3 sm:flex-row"><div className="relative flex-1"><Icon name="search" className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-stone-400" /><input className={`${inputClass} pl-12`} placeholder="문제, 정답, 제목으로 검색" value={search} onChange={(e) => setSearch(e.target.value)} /></div><button type="button" onClick={fetchItems} className="flex items-center justify-center gap-2 rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm font-semibold text-(--text-600) transition hover:border-(--brand-300) hover:text-(--brand-700)"><Icon name="refresh" className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />새로고침</button></div>
            {loading ? <div className="grid gap-4 py-6 md:grid-cols-2">{[0, 1, 2, 3].map((item) => <div key={item} className="h-44 animate-pulse rounded-3xl bg-stone-100" />)}</div> : visibleItems.length === 0 ? <div className="py-20 text-center"><span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-(--brand-100) text-xl font-black text-(--brand-700)">0</span><h3 className="mt-4 font-bold">표시할 콘텐츠가 없어요</h3><p className="mt-2 text-sm text-(--text-600)">검색어를 바꾸거나 첫 콘텐츠를 등록해보세요.</p></div> : (
              <div className="mt-5 grid items-start gap-4 md:grid-cols-2">{visibleItems.map((item, index) => { const isEditing = editingId === item.id; return (
                <article key={item.id || `${tab}-${index}`} className={`rounded-3xl border p-5 transition ${isEditing ? "border-(--brand-400) bg-(--brand-50)/50 ring-4 ring-(--brand-100)" : "border-stone-200 bg-white hover:-translate-y-0.5 hover:border-(--brand-300) hover:shadow-lg"}`}>
                  <div className="mb-4 flex items-start justify-between gap-4"><div className="flex items-center gap-3"><span className="flex h-9 min-w-9 items-center justify-center rounded-xl bg-(--brand-100) px-2 text-xs font-black text-(--brand-700)">#{item.id || index + 1}</span><div><span className="block text-xs font-semibold text-(--brand-600)">{activeTab.shortLabel}</span>{item.difficulty && <span className="mt-0.5 block text-[11px] uppercase tracking-wide text-stone-400">{item.difficulty}</span>}</div></div>{!isEditing && <button type="button" onClick={() => beginEdit(item)} className="rounded-xl p-2 text-stone-400 transition hover:bg-(--brand-100) hover:text-(--brand-700)" aria-label="수정"><Icon name="edit" className="h-4 w-4" /></button>}</div>
                  {isEditing ? renderEditFields(item) : <>{item.title && <h3 className="text-lg font-bold">{item.title}</h3>}<p className={`whitespace-pre-wrap leading-6 text-(--text-900) ${item.title ? "mt-2 text-sm" : "font-medium"}`}>{item.question || item.problem}</p><div className="mt-4 rounded-2xl bg-stone-50 px-4 py-3"><span className="text-[11px] font-bold uppercase tracking-[0.14em] text-(--brand-500)">정답</span><p className="mt-1 line-clamp-3 text-sm leading-6 text-(--text-600)">{item.answer}</p></div></>}
                  {isEditing && <div className="mt-4 flex flex-wrap justify-end gap-2"><button type="button" onClick={() => setEditingId(null)} className="flex items-center gap-1.5 rounded-xl border border-stone-200 px-3 py-2 text-sm font-semibold text-stone-500"><Icon name="close" className="h-4 w-4" />취소</button><button type="button" onClick={() => deleteItem(item)} className="flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-600"><Icon name="trash" className="h-4 w-4" />삭제</button><button type="button" disabled={savingId === item.id} onClick={() => updateItem(item.id)} className="flex items-center gap-1.5 rounded-xl bg-(--brand-700) px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"><Icon name="check" className="h-4 w-4" />{savingId === item.id ? "저장 중" : "저장"}</button></div>}
                </article>
              ); })}</div>
            )}
          </div>
        )}
      </section>
    </main>
  );
}

export default AdminQuiz;
