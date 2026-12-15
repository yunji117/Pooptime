import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { MypageShell, MypageState } from "../components/MypageShell";

function Support() {
  const navigate = useNavigate();
  const [tab, setTab] = useState("send");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [listLoading, setListLoading] = useState(false);
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");

  const userId = sessionStorage.getItem("id");

  useEffect(() => {
    if (!userId) {
      navigate("/Login");
    }
  }, [navigate, userId]);

  const fetchMyInquiries = async () => {
    setListLoading(true);
    try {
      const response = await fetch("http://localhost:8080/support/my", {
        credentials: "include",
      });

      if (response.status === 401) {
        navigate("/Login");
        return;
      }

      const result = await response.json();
      if (result?.success) {
        setItems(result.items || []);
      }
    } catch (err) {
      console.error("문의 내역 조회 실패", err);
    } finally {
      setListLoading(false);
    }
  };

  useEffect(() => {
    if (tab === "history") {
      fetchMyInquiries();
    }
  }, [tab]);

  const submitInquiry = async () => {
    if (!message.trim()) {
      setError("문의 내용을 입력해주세요.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch("http://localhost:8080/support", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ message: message.trim() }),
      });

      if (response.status === 401) {
        navigate("/Login");
        return;
      }

      const result = await response.json();
      if (result?.success) {
        setMessage("");
        setTab("history");
      } else {
        setError(result?.message || "문의 전송 실패");
      }
    } catch (err) {
      console.error("문의 전송 실패", err);
      setError("문의 전송 실패");
    } finally {
      setLoading(false);
    }
  };

  return (
    <MypageShell eyebrow="HELP CENTER" title="고객센터" description="서비스 이용 중 궁금한 점을 남겨주세요.">
      <div className="mb-4 grid grid-cols-2 rounded-2xl bg-stone-200/70 p-1">
        {[{ key: "send", label: "문의 보내기" }, { key: "history", label: "문의 내역" }].map((item) => (
          <button key={item.key} type="button" onClick={() => setTab(item.key)} className={`rounded-xl px-3 py-3 text-sm font-bold transition ${tab === item.key ? "bg-white text-(--brand-800) shadow-sm" : "text-stone-500"}`}>{item.label}</button>
        ))}
      </div>

      {tab === "send" && (
        <section className="rounded-[2rem] border border-stone-200 bg-white p-5 shadow-[0_18px_45px_-42px_rgba(61,38,31,0.55)] sm:p-7">
          <label htmlFor="support-message" className="text-sm font-bold text-(--text-900)">문의 내용</label>
          <p className="mt-1 text-xs text-(--text-600)">확인이 필요한 내용을 자세히 작성해 주세요.</p>
          <textarea id="support-message" className="mt-4 min-h-44 w-full resize-y rounded-2xl border border-stone-200 bg-stone-50 p-4 text-sm leading-6 outline-none transition placeholder:text-stone-400 focus:border-(--brand-400) focus:bg-white focus:ring-4 focus:ring-(--brand-100)" placeholder="문의 내용을 입력해 주세요." value={message} onChange={(e) => setMessage(e.target.value)} />
          <div className="mt-2 flex items-center justify-between gap-3"><span className="text-xs text-red-500">{error}</span><span className="shrink-0 text-xs text-stone-400">{message.length}자</span></div>
          <button type="button" onClick={submitInquiry} disabled={loading} className="mt-5 w-full rounded-2xl bg-(--brand-600) px-4 py-3.5 text-sm font-bold text-white shadow-lg shadow-(--brand-200) transition hover:-translate-y-0.5 hover:bg-(--brand-700) disabled:cursor-not-allowed disabled:opacity-50">{loading ? "전송 중..." : "문의 보내기"}</button>
        </section>
      )}

      {tab === "history" && (
        <MypageState loading={listLoading} emptyTitle="아직 보낸 문의가 없어요" emptyDescription="궁금한 점이 있다면 문의를 남겨주세요.">
          {!listLoading && items.length > 0 ? (
            <div className="space-y-3">
              {items.map((item) => (
                <article key={item.id} className="rounded-3xl border border-stone-200 bg-white p-5 shadow-[0_18px_45px_-42px_rgba(61,38,31,0.55)]">
                  <div className="flex flex-wrap items-center justify-between gap-2"><span className="text-xs text-stone-400">{new Date(item.created_at).toLocaleString("ko-KR")}</span><span className={`rounded-full px-3 py-1 text-[11px] font-bold ${item.reply ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>{item.reply ? "답변 완료" : "답변 대기"}</span></div>
                  <p className="mt-4 whitespace-pre-line break-keep text-sm leading-7 text-(--text-900)">{item.message}</p>
                  <div className="mt-4 rounded-2xl bg-(--brand-50) p-4"><p className="text-[11px] font-bold tracking-wider text-(--brand-600)">ANSWER</p><p className="mt-2 whitespace-pre-line break-keep text-sm leading-6 text-(--text-600)">{item.reply || "답변을 준비하고 있습니다."}</p></div>
                </article>
              ))}
            </div>
          ) : null}
        </MypageState>
      )}
    </MypageShell>
  );
}

export default Support;
