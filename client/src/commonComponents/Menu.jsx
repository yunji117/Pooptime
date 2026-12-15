import { useLocation, useNavigate } from "react-router-dom";

const categories = [
  { key: "quiz", label: "퀴즈" },
  { key: "knowledge", label: "상식" },
  { key: "horror", label: "괴담" },
];

function Menu() {
  const navigate = useNavigate();
  const location = useLocation();
  const activeCategory = location.state?.category || "quiz";
  const navHandle = (category) => {
    if (category === 'quiz') {
      navigate('/Quiz', {
        state: { category }
      })
    } else if (category === 'knowledge') {
      navigate('/Quiz', {
        state: { category }
      })
    } else if (category === 'horror') {
      navigate('/Quiz', {
        state: { category }
      })
    }
  }

  return (
    <nav aria-label="퀴즈 카테고리" className="mx-auto mb-5 flex w-full border-b border-stone-200">
      {categories.map((item) => {
        const isActive = activeCategory === item.key;
        return (
          <button
            key={item.key}
            type="button"
            aria-pressed={isActive}
            className={`relative min-w-0 flex-1 px-2 py-3.5 text-sm font-bold transition-colors ${isActive ? "text-(--text-900)" : "text-stone-400 hover:text-(--text-600)"}`}
            onClick={() => navHandle(item.key)}
          >
            <span className="truncate">{item.label}</span>
            {isActive && <span className="absolute inset-x-5 bottom-0 h-0.5 rounded-full bg-(--brand-700)" />}
          </button>
        );
      })}
    </nav>
  );
}

export default Menu;
