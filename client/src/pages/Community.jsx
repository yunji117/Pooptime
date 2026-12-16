import { useContext, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LoginContext } from "../context/loginContext";

const POSTS_PER_PAGE = 6;

const formatPostDate = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("ko-KR", { month: "long", day: "numeric" }).format(date);
};

export default function Community() {
  const [posts, setPosts] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchValue, setSearchValue] = useState("");
  const { isLogin } = useContext(LoginContext);
  const navigate = useNavigate();

  useEffect(() => {
    let isMounted = true;
    fetch("http://localhost:8080/community/post")
      .then((response) => {
        if (!response.ok) throw new Error("load failed");
        return response.json();
      })
      .then((community) => {
        if (isMounted) setPosts(Array.isArray(community) ? community : []);
      })
      .catch(() => {
        if (isMounted) setError("게시글을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.");
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });
    return () => { isMounted = false; };
  }, []);

  const filteredPosts = useMemo(() => {
    const keyword = searchValue.trim().toLocaleLowerCase("ko-KR");
    if (!keyword) return posts;
    return posts.filter((post) =>
      [post.title, post.nickname, post.content]
        .filter(Boolean)
        .some((value) => String(value).toLocaleLowerCase("ko-KR").includes(keyword))
    );
  }, [posts, searchValue]);

  const totalPages = Math.max(1, Math.ceil(filteredPosts.length / POSTS_PER_PAGE));
  const startIndex = (currentPage - 1) * POSTS_PER_PAGE;
  const visiblePosts = filteredPosts.slice(startIndex, startIndex + POSTS_PER_PAGE);

  useEffect(() => { setCurrentPage(1); }, [searchValue]);
  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [currentPage, totalPages]);

  return (
    <section className="w-full max-w-2xl pb-8">
      <header className="mb-7 flex items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-xs font-bold tracking-[0.18em] text-(--brand-600)">POOPTIME TALK</p>
          <h1 className="text-[clamp(1.8rem,7vw,2.35rem)] font-black tracking-[-0.04em] text-(--text-900)">커뮤니티</h1>
          <p className="mt-2 text-sm leading-6 text-(--text-600)">가볍게 묻고, 자유롭게 이야기해요.</p>
        </div>
        {isLogin && (
          <button type="button" onClick={() => navigate("/Community/Write")} className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-(--brand-700) px-4 py-3 text-sm font-bold text-white shadow-[0_10px_24px_rgba(114,72,53,0.18)] transition hover:-translate-y-0.5 hover:bg-(--brand-800)">
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current" strokeWidth="2"><path d="M12 5v14M5 12h14" strokeLinecap="round" /></svg>
            글쓰기
          </button>
        )}
      </header>

      <div className="mb-5 rounded-[1.4rem] border border-stone-200 bg-white p-2 shadow-[0_12px_35px_rgba(61,38,31,0.05)]">
        <label className="flex items-center gap-3 rounded-[1rem] bg-stone-50 px-4 py-3.5 focus-within:ring-2 focus-within:ring-(--brand-200)">
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 shrink-0 fill-none stroke-stone-400" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="m16.5 16.5 4 4" strokeLinecap="round" /></svg>
          <span className="sr-only">커뮤니티 검색</span>
          <input type="search" className="min-w-0 flex-1 bg-transparent text-sm text-(--text-900) outline-none placeholder:text-stone-400" placeholder="궁금한 이야기를 검색해 보세요" value={searchValue} onChange={(event) => setSearchValue(event.target.value)} />
          {searchValue && (
            <button type="button" onClick={() => setSearchValue("")} className="rounded-full p-1 text-stone-400 hover:bg-stone-200 hover:text-stone-600" aria-label="검색어 지우기">
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current" strokeWidth="2"><path d="m7 7 10 10M17 7 7 17" strokeLinecap="round" /></svg>
            </button>
          )}
        </label>
      </div>

      <div className="overflow-hidden rounded-[1.75rem] border border-stone-200 bg-white shadow-[0_18px_50px_rgba(61,38,31,0.06)]">
        <div className="flex items-center justify-between border-b border-stone-100 px-5 py-4 sm:px-6">
          <h2 className="text-sm font-bold text-(--text-900)">전체 이야기</h2>
          <span className="text-xs font-semibold text-stone-400">{filteredPosts.length}개의 글</span>
        </div>

        {isLoading ? (
          <div className="space-y-1 p-3" aria-label="게시글을 불러오는 중">
            {[0, 1, 2, 3].map((item) => (
              <div key={item} className="animate-pulse rounded-2xl px-3 py-4"><div className="mb-3 h-4 w-2/3 rounded bg-stone-100" /><div className="h-3 w-1/3 rounded bg-stone-100" /></div>
            ))}
          </div>
        ) : error ? (
          <div className="px-6 py-16 text-center"><div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-(--brand-50) text-xl">!</div><p className="text-sm font-semibold text-(--text-600)">{error}</p></div>
        ) : visiblePosts.length > 0 ? (
          <div className="divide-y divide-stone-100 px-3 sm:px-4">
            {visiblePosts.map((post) => (
              <Link to={`/Community/CommunityDetail/${post.board_id}`} key={post.board_id} className="group flex items-center gap-4 rounded-2xl px-3 py-4 transition hover:bg-(--brand-50) sm:px-4 sm:py-5" state={post.nickname}>
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-(--brand-100) text-sm font-black text-(--brand-700)">{(post.nickname || "익").slice(0, 1)}</div>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-[0.95rem] font-bold tracking-[-0.02em] text-(--text-900) group-hover:text-(--brand-700)">{post.title}</h3>
                  <div className="mt-1.5 flex items-center gap-2 text-xs text-stone-400"><span className="max-w-28 truncate">{post.nickname || "익명"}</span><span className="h-0.5 w-0.5 rounded-full bg-stone-300" /><time>{formatPostDate(post.date)}</time></div>
                </div>
                <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 shrink-0 fill-none stroke-stone-300 transition group-hover:translate-x-0.5 group-hover:stroke-(--brand-600)" strokeWidth="2"><path d="m9 5 7 7-7 7" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </Link>
            ))}
          </div>
        ) : (
          <div className="px-6 py-16 text-center"><div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-stone-100 text-2xl">💬</div><p className="font-bold text-(--text-900)">{searchValue ? "검색 결과가 없어요" : "아직 게시글이 없어요"}</p><p className="mt-2 text-sm text-(--text-600)">{searchValue ? "다른 검색어로 찾아보세요." : "첫 번째 이야기를 남겨보세요."}</p></div>
        )}

        {totalPages > 1 && !isLoading && !error && (
          <nav className="flex items-center justify-center gap-1 border-t border-stone-100 px-4 py-4" aria-label="커뮤니티 페이지">
            <button type="button" onClick={() => setCurrentPage((page) => Math.max(1, page - 1))} disabled={currentPage === 1} className="rounded-full p-2 text-(--text-600) hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-30" aria-label="이전 페이지"><svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current" strokeWidth="2"><path d="m15 5-7 7 7 7" strokeLinecap="round" strokeLinejoin="round" /></svg></button>
            {Array.from({ length: totalPages }, (_, index) => index + 1).filter((page) => Math.abs(page - currentPage) <= 2 || page === 1 || page === totalPages).map((page, index, pages) => (
              <span key={page} className="contents">
                {index > 0 && page - pages[index - 1] > 1 && <span className="px-1 text-stone-300">···</span>}
                <button type="button" onClick={() => setCurrentPage(page)} aria-current={currentPage === page ? "page" : undefined} className={`h-8 min-w-8 rounded-full px-2 text-xs font-bold transition ${currentPage === page ? "bg-(--brand-700) text-white" : "text-(--text-600) hover:bg-stone-100"}`}>{page}</button>
              </span>
            ))}
            <button type="button" onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))} disabled={currentPage === totalPages} className="rounded-full p-2 text-(--text-600) hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-30" aria-label="다음 페이지"><svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current" strokeWidth="2"><path d="m9 5 7 7-7 7" strokeLinecap="round" strokeLinejoin="round" /></svg></button>
          </nav>
        )}
      </div>
      {!isLogin && <p className="mt-5 text-center text-xs leading-5 text-stone-400">로그인하면 글과 댓글을 남길 수 있어요.</p>}
    </section>
  );
}
