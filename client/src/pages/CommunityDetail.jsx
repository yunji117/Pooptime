import { useContext, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { LoginContext } from "../context/loginContext";

function CommunityDetail() {
  const { board_id } = useParams();
  const { isLogin } = useContext(LoginContext);
  const navigate = useNavigate();
  const [data, setData] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [nick, setNick] = useState(sessionStorage.getItem("user_nick") || "");
  const [userPk, setUserPk] = useState(null);
  const [content, setContent] = useState("");
  const [comments, setComments] = useState([]);
  const [recommendCount, setRecommendCount] = useState(0);
  const [isRecommended, setIsRecommended] = useState(false);
  const [isFavorited, setIsFavorited] = useState(false);

  const isOwner = Boolean(isLogin && nick && nick === data.nickname);

  useEffect(() => {
    const storedUserId = sessionStorage.getItem("user_id");
    const storedUserNick = sessionStorage.getItem("user_nick");
    const id = sessionStorage.getItem("id");
    if (!storedUserId || !storedUserNick) {
      navigate("/login");
      return;
    }
    setNick(storedUserNick);
    setUserPk(id);
  }, [navigate]);

  useEffect(() => {
    setIsLoading(true);
    fetch(`http://localhost:8080/community/post/${board_id}`)
      .then((response) => {
        if (!response.ok) throw new Error("load failed");
        return response.json();
      })
      .then((post) => setData(post || {}))
      .catch(() => setData({}))
      .finally(() => setIsLoading(false));
  }, [board_id]);

  useEffect(() => {
    if (!data.board_id) return;
    Promise.all([
      fetch(`http://localhost:8080/community/${data.board_id}/recommend-count`),
      fetch(`http://localhost:8080/community/${data.board_id}/recommend-status`, { credentials: "include" }),
      fetch(`http://localhost:8080/community/${data.board_id}/favorite-status`, { credentials: "include" }),
    ])
      .then(([count, status, favorite]) => Promise.all([count.json(), status.json(), favorite.json()]))
      .then(([countData, statusData, favoriteData]) => {
        if (countData.success) setRecommendCount(countData.count);
        if (statusData.success) setIsRecommended(statusData.isRecommended);
        if (favoriteData.success) setIsFavorited(favoriteData.isFavorited);
      })
      .catch(console.error);
  }, [data.board_id]);

  useEffect(() => {
    if (!data.board_id) return;
    fetch(`http://localhost:8080/comment/${data.board_id}`, { credentials: "include" })
      .then((response) => response.json())
      .then((items) => setComments(Array.isArray(items) ? items : []))
      .catch(console.error);

    fetch("http://localhost:8080/community/view", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ board_id: Number(data.board_id) }),
    }).catch(console.error);
  }, [data.board_id]);

  const deletePost = async (event) => {
    event.preventDefault();
    const response = await fetch(`http://localhost:8080/community/delete/${data.board_id}`, { method: "DELETE" });
    if (response.ok) {
      alert("게시글을 삭제했어요.");
      navigate("/community");
    } else {
      alert("삭제하지 못했습니다.");
    }
  };

  const handleRecommend = async () => {
    if (!isLogin) return alert("로그인이 필요합니다.");
    try {
      const response = await fetch(
        isRecommended
          ? `http://localhost:8080/community/recommend/${data.board_id}`
          : "http://localhost:8080/community/recommend",
        {
          method: isRecommended ? "DELETE" : "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          ...(!isRecommended && { body: JSON.stringify({ board_id: Number(data.board_id) }) }),
        }
      );
      if (response.ok) {
        setIsRecommended((value) => !value);
        setRecommendCount((count) => Math.max(0, count + (isRecommended ? -1 : 1)));
      }
    } catch (error) {
      console.error("추천 처리 실패", error);
    }
  };

  const handleFavorite = async () => {
    if (!isLogin) return alert("로그인이 필요합니다.");
    try {
      const response = await fetch(
        isFavorited
          ? `http://localhost:8080/community/favorite/${data.board_id}`
          : "http://localhost:8080/community/favorite",
        {
          method: isFavorited ? "DELETE" : "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          ...(!isFavorited && { body: JSON.stringify({ board_id: Number(data.board_id) }) }),
        }
      );
      if (response.ok) setIsFavorited((value) => !value);
    } catch (error) {
      console.error("즐겨찾기 처리 실패", error);
    }
  };

  const commentWrite = async () => {
    if (!content.trim()) return alert("댓글 내용을 입력해주세요.");
    const response = await fetch("http://localhost:8080/comment/write", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ content: content.trim(), user_id: Number(userPk), board_id: Number(data.board_id) }),
    });
    if (!response.ok) return alert("댓글을 등록하지 못했습니다.");
    setContent("");
    const refreshed = await fetch(`http://localhost:8080/comment/${data.board_id}`, { credentials: "include" });
    setComments(await refreshed.json());
  };

  const formatDate = (value, includeTime = false) => {
    if (!value) return "";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return new Intl.DateTimeFormat("ko-KR", {
      year: "numeric",
      month: "long",
      day: "numeric",
      ...(includeTime && { hour: "2-digit", minute: "2-digit" }),
    }).format(date);
  };

  if (isLoading) {
    return <div className="w-full max-w-2xl animate-pulse rounded-[1.75rem] border border-stone-200 bg-white p-7"><div className="mb-6 h-5 w-1/4 rounded bg-stone-100" /><div className="mb-4 h-8 w-3/4 rounded bg-stone-100" /><div className="h-48 rounded-2xl bg-stone-100" /></div>;
  }

  return (
    <article className="w-full max-w-2xl pb-8">
      <div className="mb-5 flex items-center justify-between gap-3">
        <button type="button" onClick={() => navigate(-1)} className="inline-flex items-center gap-1.5 rounded-full px-2 py-2 text-sm font-bold text-(--text-600) transition hover:bg-white hover:text-(--text-900)">
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current" strokeWidth="2"><path d="m15 5-7 7 7 7" strokeLinecap="round" strokeLinejoin="round" /></svg>
          목록
        </button>
        {isOwner && (
          <div className="flex items-center gap-2">
            <Link to={`/community/write/${data.board_id}`} state={data} className="rounded-full border border-stone-200 bg-white px-4 py-2 text-xs font-bold text-(--text-600) hover:border-(--brand-300) hover:text-(--brand-700)">수정</Link>
            <button type="button" onClick={deletePost} className="rounded-full border border-stone-200 bg-white px-4 py-2 text-xs font-bold text-stone-400 hover:border-red-200 hover:bg-red-50 hover:text-red-500">삭제</button>
          </div>
        )}
      </div>

      <div className="overflow-hidden rounded-[1.75rem] border border-stone-200 bg-white shadow-[0_18px_50px_rgba(61,38,31,0.06)]">
        <header className="border-b border-stone-100 px-5 py-6 sm:px-8 sm:py-8">
          <p className="mb-3 text-xs font-bold tracking-[0.14em] text-(--brand-600)">COMMUNITY</p>
          <h1 className="break-words text-[clamp(1.45rem,6vw,2rem)] font-black leading-snug tracking-[-0.035em] text-(--text-900)">{data.title}</h1>
          <div className="mt-5 flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-(--brand-100) text-sm font-black text-(--brand-700)">{(data.nickname || "익").slice(0, 1)}</div>
            <div><p className="text-sm font-bold text-(--text-900)">{data.nickname || "익명"}</p><time className="mt-0.5 block text-xs text-stone-400">{formatDate(data.date)}</time></div>
          </div>
        </header>

        <div className="community-article min-h-56 px-5 py-7 text-[0.95rem] leading-8 text-(--text-900) sm:px-8 sm:py-9" dangerouslySetInnerHTML={{ __html: data.content || "" }} />

        <div className="flex items-center gap-2 border-t border-stone-100 px-5 py-4 sm:px-8">
          <button type="button" onClick={handleRecommend} aria-pressed={isRecommended} className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold transition ${isRecommended ? "bg-(--brand-100) text-(--brand-700)" : "bg-stone-100 text-(--text-600) hover:bg-stone-200"}`}>
            <svg aria-hidden="true" viewBox="0 0 24 24" className={`h-4 w-4 ${isRecommended ? "fill-current" : "fill-none"} stroke-current`} strokeWidth="1.8"><path d="M7.5 10.5V20H4a2 2 0 0 1-2-2v-5.5a2 2 0 0 1 2-2h3.5Zm0 0 3.2-6.1A2.4 2.4 0 0 1 15 6v4.5h4.1a2 2 0 0 1 2 2.4l-1 5.2a2.4 2.4 0 0 1-2.4 1.9H7.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
            좋아요 {recommendCount}
          </button>
          <button type="button" onClick={handleFavorite} aria-pressed={isFavorited} className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold transition ${isFavorited ? "bg-(--brand-100) text-(--brand-700)" : "bg-stone-100 text-(--text-600) hover:bg-stone-200"}`}>
            <svg aria-hidden="true" viewBox="0 0 24 24" className={`h-4 w-4 ${isFavorited ? "fill-current" : "fill-none"} stroke-current`} strokeWidth="1.8"><path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z" strokeLinejoin="round" /></svg>
            {isFavorited ? "저장됨" : "저장"}
          </button>
        </div>
      </div>

      <section className="mt-5 rounded-[1.75rem] border border-stone-200 bg-white p-5 shadow-[0_16px_45px_rgba(61,38,31,0.05)] sm:p-7">
        <div className="mb-5 flex items-center justify-between"><h2 className="text-base font-black text-(--text-900)">댓글</h2><span className="text-xs font-bold text-stone-400">{comments.length}</span></div>
        <div className="flex items-center gap-2 rounded-2xl border border-stone-200 bg-stone-50 p-2 focus-within:border-(--brand-300) focus-within:bg-white">
          <input type="text" value={content} onChange={(event) => setContent(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.nativeEvent.isComposing) commentWrite(); }} className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm outline-none placeholder:text-stone-400" placeholder="따뜻한 댓글을 남겨주세요" />
          <button type="button" onClick={commentWrite} className="shrink-0 rounded-xl bg-(--brand-700) px-4 py-2.5 text-xs font-bold text-white hover:bg-(--brand-800)">등록</button>
        </div>
        <div className="mt-6 divide-y divide-stone-100">
          {comments.length > 0 ? comments.map((comment) => (
            <div key={comment.id} className="py-4 first:pt-0 last:pb-0">
              <div className="flex items-center justify-between gap-3"><p className="text-sm font-bold text-(--text-900)">{comment.user_nick}</p><time className="shrink-0 text-[0.7rem] text-stone-400">{formatDate(comment.date, true)}</time></div>
              <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-(--text-600)">{comment.content}</p>
            </div>
          )) : <p className="py-8 text-center text-sm text-stone-400">첫 댓글을 남겨보세요.</p>}
        </div>
      </section>
    </article>
  );
}

export default CommunityDetail;
