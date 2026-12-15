const categoryMeta = {
  quiz: { label: "유머 퀴즈", description: "정답을 입력해 보세요" },
  knowledge: { label: "상식 퀴즈", description: "알고 있는 답을 골똘히 생각해 보세요" },
  horror: { label: "괴담", description: "이야기 속 단서를 찾아보세요" },
};

function QuizCard({quizData, category, current = 1, total = 1, className = ""}) {
  const meta = categoryMeta[category] || categoryMeta.quiz;
  const progress = total > 0 ? Math.min((current / total) * 100, 100) : 0;

  return(
    <div
      className={`rounded-[28px] border border-stone-200 bg-white p-5 shadow-[0_10px_35px_rgba(30,25,20,0.06)] sm:p-7 ${className}`}
      key={quizData?.quiz_id || 0}
    >
      <div className="mb-7">
        <div className="mb-3 flex items-center justify-between text-xs font-bold">
          <span className="text-(--brand-600)">{meta.label}</span>
          <span className="tabular-nums text-stone-400"><strong className="text-(--text-900)">{current}</strong> / {total}</span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-stone-100">
          <div className="h-full rounded-full bg-(--brand-600) transition-[width] duration-500" style={{ width: `${progress}%` }} />
        </div>
      </div>
      {category === 'horror' ? (
        <>
          <h2 className="mb-4 text-xl font-extrabold tracking-tight text-(--text-900) sm:text-2xl">{quizData?.title || '이름 없는 이야기'}</h2>
          <p className="whitespace-pre-wrap text-[15px] leading-7 text-(--text-600) sm:leading-8">{quizData?.problem || '...'}</p>
        </>
      ) : (
        <div className="flex min-h-52 flex-col items-center justify-center px-1 py-6 text-center sm:min-h-64 sm:px-8">
          <p className="whitespace-pre-wrap text-[clamp(1.35rem,4vw,1.8rem)] font-extrabold leading-[1.45] tracking-[-0.025em] text-(--text-900)">{quizData?.question || '...'}</p>
          <p className="mt-4 text-xs text-stone-400">{meta.description}</p>
        </div>
      )}
    </div>
  )
}

export default QuizCard;
