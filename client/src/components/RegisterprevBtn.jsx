function RegisterprevBtn({ flag, setFlag }) {
  if (flag === 0) {
    return <span className="h-10" aria-hidden="true" />;
  }

  return (
    <button
      type="button"
      className="inline-flex h-10 items-center gap-1.5 rounded-full border border-stone-200 bg-white px-3.5 text-sm font-semibold text-(--text-600) transition hover:border-(--brand-300) hover:bg-(--brand-50) hover:text-(--brand-800)"
      onClick={() => {
        setFlag(flag - 1);
      }}
    >
      <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
      </svg>
      이전
    </button>
  );
}

export default RegisterprevBtn;
