import { useEffect, useState } from "react";

import QuizCard from "../components/QuizCard";
import QuizButton from "../components/QuizButton";
import { useLocation, useNavigate } from "react-router-dom";
import fallbackQuiz from "../../../server/routes/quiz.json";
import fallbackHorror from "../../../server/routes/horror.json";

const fallbackDataByCategory = {
  quiz: fallbackQuiz,
  horror: fallbackHorror,
};

function AllCategory() {
  const location = useLocation();
  const navigate = useNavigate();
  const category = location.state?.category || "quiz"; // 기본값 설정
  const isHorror = category === "horror";
  const [data, setData] = useState([]);
  const [num, setNum] = useState(Number(localStorage.getItem(`${category}Num`)) || 0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [loadedCategory, setLoadedCategory] = useState(null);

  //로컬스토리지 - num이 변할 때마다 데이터 저장
  useEffect(() => {
    localStorage.setItem(`${category}Num`, num.toString())
  }, [category, num])

  useEffect(() => {
    setNum(Number(localStorage.getItem(`${category}Num`)) || 0);
  }, [category]);

  //fetch 가져오기
  useEffect(() => {
    const controller = new AbortController();

    setIsLoading(true);
    setError("");
    fetch(`http://localhost:8080/${category}`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) {
          throw new Error(`퀴즈를 불러오지 못했습니다. (${res.status})`);
        }
        return res.json();
      })
      .then((items) => {
        if (!Array.isArray(items) || items.length === 0) {
          throw new Error("등록된 퀴즈가 없습니다.");
        }
        setData(items);
        setLoadedCategory(category);
        setNum((current) => Math.min(current, items.length - 1));
      })
      .catch((fetchError) => {
        if (fetchError.name !== "AbortError") {
          console.error(fetchError);
          setData([]);
          setLoadedCategory(null);
          setError("퀴즈 서버에 연결할 수 없습니다. 백엔드 서버를 확인해주세요.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => controller.abort();
  }, [category])

  const visibleData = loadedCategory === category
    ? data
    : fallbackDataByCategory[category] || [];
  const visibleNum = Math.min(num, Math.max(visibleData.length - 1, 0));

  //버튼 이벤트
  const prevBtn = () => {
    if (num > 0) {
      setNum(num - 1);
    }
  }
  const nextBtn = () => {
    if (num < visibleData.length - 1) {
      setNum(num + 1);
    }
  }

  if (isLoading && visibleData.length === 0) {
    return (
      <div className="w-full max-w-3xl px-4">
        <div className="rounded-2xl bg-(--surface-0) p-8 text-center text-(--text-600) shadow-sm">
          퀴즈를 불러오는 중입니다.
        </div>
      </div>
    );
  }

  if ((error && visibleData.length === 0) || (!isLoading && visibleData.length === 0)) {
    return (
      <div className="w-full max-w-3xl px-4">
        <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center text-sm text-red-700">
          {error || "표시할 퀴즈가 없습니다."}
        </div>
      </div>
    );
  }

  //정답확인


  return (
    <div className={`w-full max-w-3xl px-4 ${isHorror ? "pb-20 -mt-4" : ""}`}>
      <div className={isHorror ? "flex min-h-[calc(100vh-9.5rem)] flex-col gap-4" : "w-full"}>
        <div className={isHorror ? "flex-1 min-h-0" : ""}>
          <QuizCard
            quizData={visibleData[visibleNum]}
            category={category}
            className={isHorror ? "h-full min-h-72 max-h-[calc(100vh-10rem)] overflow-y-auto pb-24" : ""}
          />
        </div>
        <div className={isHorror ? "sticky bottom-30 z-10 rounded-2xl border border-(--brand-100) bg-(--surface-0)/95 p-4 shadow-[0_10px_30px_rgba(0,0,0,0.08)] backdrop-blur" : "mt-6"}>
          <QuizButton
            nextBtn={() => nextBtn()}
            prevBtn={() => prevBtn()}
            data={visibleData[visibleNum]}
            category={category}
            isFirst={visibleNum === 0}
            isLast={visibleNum >= visibleData.length - 1}
          />
          <div className="mt-3 flex justify-end">
            <button
              type="button"
              onClick={() => navigate("/Quiz/request")}
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-(--text-600) transition hover:bg-(--brand-50) hover:text-(--brand-800)"
            >
              <span className="text-base leading-none text-(--brand-600)">+</span>
              {"\uD034\uC988 등록 요청하기"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AllCategory;
