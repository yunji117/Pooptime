function ToastPopup({ text, isShow, textColor, onClose }) {
  if (!isShow) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed left-1/2 top-6 z-60 flex w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 items-center gap-3 rounded-2xl border border-stone-200 bg-white px-4 py-3 text-left shadow-[0_18px_50px_-20px_rgba(61,38,31,0.55)]"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-(--brand-100) text-(--brand-700)">
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v4m0 4h.01M10.3 3.9 2.7 17.1A2 2 0 0 0 4.4 20h15.2a2 2 0 0 0 1.7-2.9L13.7 3.9a2 2 0 0 0-3.4 0Z" />
        </svg>
      </span>
      <p className={`min-w-0 flex-1 text-sm font-semibold ${textColor || 'text-(--text-900)'}`}>{text}</p>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="shrink-0 rounded-xl bg-(--brand-100) px-3 py-2 text-xs font-bold text-(--brand-800) transition hover:bg-(--brand-200)"
        >
          확인
        </button>
      )}
    </div>
  );
}

export default ToastPopup;
