function NavButton({ onClick, isOpen }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-expanded={isOpen}
      aria-label={isOpen ? "메뉴 닫기" : "메뉴 열기"}
      className={`pointer-events-auto relative z-50 mb-7 flex h-17.5 w-17.5 cursor-pointer items-center justify-center rounded-full border border-white/30 text-white shadow-[0_14px_34px_rgba(61,38,31,0.34)] transition-all duration-500 ease-[cubic-bezier(.2,.8,.2,1)] hover:-translate-y-1 ${isOpen ? "rotate-180 bg-(--brand-900)" : "bg-(--brand-600) hover:bg-(--brand-700)"}`}
    >
      <span className={`absolute h-0.5 w-6 rounded-full bg-white transition-all duration-400 ${isOpen ? "rotate-45" : "-translate-y-2"}`} />
      <span className={`absolute h-0.5 rounded-full bg-white transition-all duration-300 ${isOpen ? "w-0 opacity-0" : "w-4 opacity-100"}`} />
      <span className={`absolute h-0.5 w-6 rounded-full bg-white transition-all duration-400 ${isOpen ? "-rotate-45" : "translate-y-2"}`} />
      <span aria-hidden="true" className={`absolute inset-1 rounded-full border border-white/15 transition-transform duration-700 ${isOpen ? "scale-110" : "scale-100"}`} />
    </button>
  );
}

export default NavButton;
