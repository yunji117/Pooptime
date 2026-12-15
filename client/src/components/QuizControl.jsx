function QuizControl({btnText, answerBtn, prevBtn, nextBtn}){
  return(
    <div className="flex flex-col gap-3">
      <button type="button" onClick={answerBtn} className="w-full rounded-2xl bg-stone-100 px-5 py-3.5 text-sm font-bold leading-6 text-(--text-600) transition hover:bg-stone-200">
        {btnText}
      </button>
      <div className="grid grid-cols-2 gap-3">
        <button type="button" onClick={prevBtn} className="flex items-center justify-center gap-2 rounded-2xl border border-stone-200 bg-white px-3 py-3.5 text-sm font-bold text-(--text-600) transition hover:bg-stone-50">
          <span aria-hidden="true">←</span> 이전
        </button>
        <button type="button" onClick={nextBtn} className="flex items-center justify-center gap-2 rounded-2xl bg-(--brand-700) px-3 py-3.5 text-sm font-bold text-white transition hover:bg-(--brand-800)">
          다음 <span aria-hidden="true">→</span>
        </button>
      </div>
    </div>
  )
}

export default QuizControl;
