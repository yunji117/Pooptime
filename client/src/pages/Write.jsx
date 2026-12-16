import { useLocation, useNavigate, useParams } from "react-router-dom";
import QuilEditor from "../components/QuilEditor.jsx";
import { useState } from "react";

function Write() {
  //링크에 숫자가 있으면
  const params = useParams();
  const [page] = useState(params.board_id || null);
  //입력될 내용
  const location = useLocation();
  const [data, setData] = useState(location.state || {});
  // 작성 완료 -> 상세페이지로 이동
  const navigate = useNavigate();

  // 유저 아이디
  const user_id = sessionStorage.getItem("id");
  // const user_pk = sessionStorage.getItem('id')

  // 글 등록 이벤트
  const writeBtn = async (e) => {
    e.preventDefault();
    if (!data.title?.trim()) return alert("제목을 입력해주세요.");
    if (!data.content?.replace(/<[^>]*>/g, "").trim()) return alert("내용을 입력해주세요.");
    //fetch
    const response = await fetch("http://localhost:8080/community/write", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        user_id,
        title: data.title,
        content: data.content,
      }),
    });

    if (response.ok) {
      alert("글 등록 성공");
      navigate("/community");
    } else {
      alert("등록 실패했습니다");
    }
  };

  //수정 클릭 이벤트
  const editBtn = async (e) => {
    e.preventDefault();
    if (!data.title?.trim()) return alert("제목을 입력해주세요.");
    if (!data.content?.replace(/<[^>]*>/g, "").trim()) return alert("내용을 입력해주세요.");

    //fetch
    const response = await fetch(
      `http://localhost:8080/community/update/${data.board_id}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ title: data.title, content: data.content }),
      }
    );

    if (response.ok) {
      alert("글 수정 성공");
      navigate(`/community/communityDetail/${page}`);
    } else {
      alert("수정 실패했습니다");
    }
  };

  return (
    <section className="w-full max-w-2xl pb-8">
      <button type="button" onClick={() => navigate(-1)} className="mb-5 inline-flex items-center gap-1.5 rounded-full px-2 py-2 text-sm font-bold text-(--text-600) transition hover:bg-white hover:text-(--text-900)">
        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current" strokeWidth="2"><path d="m15 5-7 7 7 7" strokeLinecap="round" strokeLinejoin="round" /></svg>
        돌아가기
      </button>

      <header className="mb-7">
        <p className="mb-2 text-xs font-bold tracking-[0.18em] text-(--brand-600)">WRITE A STORY</p>
        <h1 className="text-[clamp(1.75rem,7vw,2.25rem)] font-black tracking-[-0.04em] text-(--text-900)">{page ? "이야기 수정" : "새 이야기"}</h1>
        <p className="mt-2 text-sm leading-6 text-(--text-600)">함께 나누고 싶은 이야기를 편하게 적어주세요.</p>
      </header>

      <form className="overflow-hidden rounded-[1.75rem] border border-stone-200 bg-white p-5 shadow-[0_18px_50px_rgba(61,38,31,0.06)] sm:p-7" onSubmit={page ? editBtn : writeBtn}>
        <div className="mb-6">
          <label htmlFor="title" className="mb-2.5 block text-sm font-bold text-(--text-900)">제목</label>
          <input
              className="h-13 w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 text-sm font-semibold text-(--text-900) outline-none transition placeholder:font-normal placeholder:text-stone-400 focus:border-(--brand-300) focus:bg-white focus:ring-4 focus:ring-(--brand-50)"
              type="text"
              id="title"
              name="title"
              required
              maxLength={80}
              placeholder="어떤 이야기인가요?"
              onChange={(e) => setData({ ...data, title: e.target.value })}
              value={data.title || ""}
            />
          <p className="mt-2 text-right text-[0.7rem] text-stone-400">{(data.title || "").length}/80</p>
          </div>
        <div>
          <label className="mb-2.5 block text-sm font-bold text-(--text-900)">내용</label>
          <QuilEditor value={data.content || ""} onChange={(content) => setData({ ...data, content })} />
        </div>
        <div className="mt-8 flex gap-3">
          <button type="button" onClick={() => navigate(-1)} className="h-13 flex-1 rounded-2xl border border-stone-200 bg-white text-sm font-bold text-(--text-600) hover:bg-stone-50">취소</button>
          <button
            className="h-13 flex-[1.6] rounded-2xl bg-(--brand-700) px-4 text-sm font-bold text-white shadow-[0_10px_22px_rgba(114,72,53,0.18)] transition hover:-translate-y-0.5 hover:bg-(--brand-800)"
            type="submit"
          >
            {page ? "수정 완료" : "이야기 등록"}
          </button>
        </div>
      </form>
    </section>
  );
}

export default Write;
