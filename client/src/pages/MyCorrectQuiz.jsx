import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { MypageShell, MypageState } from "../components/MypageShell";

const categoryLabel = {
  quiz: "유머",
  knowledge: "상식",
  horror: "괴담",
};

function MyCorrectQuiz() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState([]);

  useEffect(() => {
    const fetchCorrect = async () => {
      try {
        const response = await fetch("http://localhost:8080/quiz/correct", {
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
        console.error("맞춘 퀴즈 조회 실패", err);
      } finally {
        setLoading(false);
      }
    };

    fetchCorrect();
  }, [navigate]);

  return (
    <MypageShell eyebrow="QUIZ HISTORY" title="내가 맞춘 퀴즈" description="정답을 맞힌 문제와 답을 다시 확인해 보세요.">
      <MypageState loading={loading} emptyTitle="아직 맞춘 퀴즈가 없어요" emptyDescription="퀴즈에 도전하면 정답 기록이 이곳에 쌓여요.">
        {!loading && items.length > 0 ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {items.map((item) => (
              <article key={item.id} className="rounded-3xl border border-stone-200 bg-white p-5 shadow-[0_18px_45px_-42px_rgba(61,38,31,0.55)]">
                <span className="rounded-full bg-(--brand-50) px-3 py-1.5 text-[11px] font-bold text-(--brand-700)">{categoryLabel[item.category] || item.category}</span>
                <h2 className="mt-4 break-keep text-sm font-bold leading-6 text-(--text-900)">{item.question}</h2>
                <div className="mt-4 rounded-2xl bg-stone-50 px-4 py-3"><span className="text-[10px] font-bold tracking-wider text-(--brand-500)">ANSWER</span><p className="mt-1 text-sm text-(--text-600)">{item.answer}</p></div>
              </article>
            ))}
          </div>
        ) : null}
      </MypageState>
    </MypageShell>
  );
}

export default MyCorrectQuiz;
