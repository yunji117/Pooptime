import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ContentListItem, MypageShell, MypageState } from "../components/MypageShell";

function MyRecommend() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState([]);

  const fetchRecommends = async () => {
    try {
      const response = await fetch("http://localhost:8080/community/user/recommends", {
        credentials: "include",
      });

      if (response.status === 401) {
        navigate("/Login");
        return;
      }

      const result = await response.json();
      if (result?.success) {
        setItems(result.items || []);
      }
    } catch (err) {
      console.error("추천 컨텐츠 조회 실패", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecommends();
  }, []);

  const removeItem = async (id, boardId) => {
    try {
      await fetch(`http://localhost:8080/community/recommend/${boardId}`, {
        method: "DELETE",
        credentials: "include",
      });
      setItems((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      console.error("추천 삭제 실패", err);
    }
  };

  return (
    <MypageShell eyebrow="RECOMMENDED" title="추천한 콘텐츠" description="내가 추천을 남긴 콘텐츠를 한눈에 확인하세요.">
      <MypageState loading={loading} emptyTitle="추천한 콘텐츠가 없어요" emptyDescription="좋은 게시물을 발견하면 추천을 남겨보세요.">
        {!loading && items.length > 0 ? (
          <div className="space-y-3">
            {items.map((item) => <ContentListItem key={item.id} title={item.title} meta={`작성자 ${item.nickname || "-"}${item.date ? ` · ${String(item.date).split("T")[0].replace(/-/g, ".")}` : ""}`} onClick={() => navigate(`/Community/CommunityDetail/${item.board_id}`)} onRemove={() => removeItem(item.id, item.board_id)} removeLabel="추천 취소" />)}
          </div>
        ) : null}
      </MypageState>
    </MypageShell>
  );
}

export default MyRecommend;
