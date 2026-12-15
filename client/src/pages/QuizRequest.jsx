import { useState } from "react";
import { useNavigate } from "react-router-dom";

const quizWord = "\uD034\uC988";
const categoryOptions = [
  { value: "quiz", label: `유머 ${quizWord}`, mark: "Q" },
  { value: "knowledge", label: `상식 ${quizWord}`, mark: "K" },
  { value: "horror", label: "괴담", mark: "H" },
];
const difficultyOptions = ["easy", "medium", "hard"];
const makeItem = () => ({ category: "quiz", title: "", question: "", answer: "", difficulty: "easy" });
const inputClass = "w-full rounded-2xl border border-stone-200 bg-white px-4 py-3.5 text-sm outline-none transition placeholder:text-stone-400 focus:border-(--brand-400) focus:ring-4 focus:ring-(--brand-100)";

function QuizRequest() {
  const navigate = useNavigate();
  const [items, setItems] = useState([makeItem()]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const updateItem = (index, patch) => {
    setItems((prev) => prev.map((item, itemIndex) => itemIndex === index ? { ...item, ...patch } : item));
  };

  const changeCategory = (index, category) => {
    updateItem(index, { ...makeItem(), category });
  };

  const submit = async () => {
    setError("");
    if (!sessionStorage.getItem("id")) {
      navigate("/");
      return;
    }
    const hasEmptyField = items.some((item) => !item.question.trim() || !item.answer.trim() || (item.category === "horror" && !item.title.trim()));
    if (hasEmptyField) {
      setError("필수 항목을 모두 입력해주세요.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("http://localhost:8080/quiz-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ items }),
      });
      const result = await response.json();
      if (response.status === 401) {
        navigate("/");
        return;
      }
      if (!response.ok) throw new Error(result.message || "요청을 보내지 못했습니다.");
      setSuccess(true);
    } catch (submitError) {
      setError(submitError.message || "요청을 보내지 못했습니다.");
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <main className="mx-auto w-full max-w-xl py-8">
        <section className="rounded-[2rem] border border-stone-200 bg-white p-8 text-center shadow-[0_22px_60px_-40px_rgba(61,38,31,0.5)]">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-(--brand-100) text-(--brand-700)">
            <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="m5 12 4 4L19 6" /></svg>
          </span>
          <h1 className="mt-5 text-2xl font-bold">{quizWord} 등록 요청을 보냈어요</h1>
          <p className="mt-3 text-sm leading-6 text-(--text-600)">관리자가 확인하면 상태가 변경됩니다. 마이페이지에서 진행 상태를 확인할 수 있어요.</p>
          <div className="mt-7 grid gap-3 sm:grid-cols-2">
            <button onClick={() => navigate("/Mypage/quiz-requests")} className="rounded-2xl bg-(--brand-700) px-4 py-3 text-sm font-bold text-white">나의 요청 보기</button>
            <button onClick={() => navigate("/Quiz")} className="rounded-2xl bg-(--brand-100) px-4 py-3 text-sm font-bold text-(--brand-800)">{quizWord}로 돌아가기</button>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-3xl py-6">
      <button onClick={() => navigate("/Quiz")} className="mb-5 flex items-center gap-2 text-sm font-semibold text-(--text-600)">
        <span aria-hidden="true">←</span> {quizWord}로 돌아가기
      </button>
      <header className="rounded-[2rem] bg-(--brand-900) p-7 text-white sm:p-9">
        <p className="text-xs font-bold tracking-[0.2em] text-(--brand-300)">COMMUNITY REQUEST</p>
        <h1 className="mt-3 text-3xl font-bold">{quizWord} 등록 요청</h1>
        <p className="mt-3 text-sm leading-6 text-white/65">재미있는 문제를 알고 있나요? 여러 문제를 한 번에 제안할 수 있어요.</p>
      </header>

      <div className="mt-6 space-y-5">
        {items.map((item, index) => (
          <section key={index} className="rounded-[2rem] border border-stone-200 bg-white p-5 shadow-[0_18px_50px_-40px_rgba(61,38,31,0.5)] sm:p-7">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-(--brand-100) text-sm font-black text-(--brand-700)">{index + 1}</span><h2 className="font-bold">요청할 문제</h2></div>
              {items.length > 1 && <button onClick={() => setItems((prev) => prev.filter((_, itemIndex) => itemIndex !== index))} className="rounded-xl px-3 py-2 text-xs font-semibold text-red-500 hover:bg-red-50">삭제</button>}
            </div>

            <div className="mt-5 grid grid-cols-3 gap-2">
              {categoryOptions.map((option) => (
                <button key={option.value} type="button" onClick={() => changeCategory(index, option.value)} className={`rounded-2xl border p-3 text-center text-sm font-semibold transition ${item.category === option.value ? "border-(--brand-500) bg-(--brand-50) text-(--brand-800) ring-2 ring-(--brand-100)" : "border-stone-200 text-stone-500"}`}>
                  <span className="mx-auto mb-1 flex h-7 w-7 items-center justify-center rounded-lg bg-(--brand-100) text-xs font-black text-(--brand-700)">{option.mark}</span>{option.label}
                </button>
              ))}
            </div>

            <div className="mt-5 space-y-4">
              {item.category === "horror" && <input className={inputClass} placeholder="괴담 제목" value={item.title} onChange={(e) => updateItem(index, { title: e.target.value })} />}
              <textarea className={`${inputClass} min-h-32 resize-y leading-6`} placeholder={item.category === "horror" ? "괴담 이야기를 입력해주세요" : "문제를 입력해주세요"} value={item.question} onChange={(e) => updateItem(index, { question: e.target.value })} />
              <textarea className={`${inputClass} min-h-24 resize-y leading-6`} placeholder={item.category === "horror" ? "정답과 해설" : "정답"} value={item.answer} onChange={(e) => updateItem(index, { answer: e.target.value })} />
              {item.category === "knowledge" && <select className={inputClass} value={item.difficulty} onChange={(e) => updateItem(index, { difficulty: e.target.value })}>{difficultyOptions.map((difficulty) => <option key={difficulty} value={difficulty}>{difficulty}</option>)}</select>}
            </div>
          </section>
        ))}
      </div>

      {error && <p role="alert" className="mt-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <button disabled={items.length >= 10} onClick={() => setItems((prev) => [...prev, makeItem()])} className="rounded-2xl border border-(--brand-300) bg-white px-4 py-3.5 text-sm font-bold text-(--brand-700) disabled:opacity-40">+ 문제 추가하기</button>
        <button disabled={submitting} onClick={submit} className="rounded-2xl bg-(--brand-700) px-4 py-3.5 text-sm font-bold text-white shadow-lg shadow-(--brand-200) disabled:opacity-60">{submitting ? "요청 중..." : `${items.length}개 문제 요청하기`}</button>
      </div>
    </main>
  );
}

export default QuizRequest;
