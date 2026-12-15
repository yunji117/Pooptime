import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ContentListItem, MypageShell, MypageState } from "../components/MypageShell";

function MyFavorite() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState([]);

  const fetchFavorites = async () => {
    try {
      const response = await fetch("http://localhost:8080/community/user/favorites", {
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
      console.error("즐겨찾기 조회 실패", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFavorites();
  }, []);

  const removeItem = async (id, boardId) => {
    try {
      await fetch(`http://localhost:8080/community/favorite/${boardId}`, {
        method: "DELETE",
        credentials: "include",
      });
      setItems((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      console.error("즐겨찾기 삭제 실패", err);
    }
  };

  return (
    <MypageShell eyebrow="FAVORITES" title="즐겨찾기" description="나중에 다시 보고 싶은 콘텐츠를 한곳에 모았어요.">
      <MypageState loading={loading} emptyTitle="저장한 콘텐츠가 없어요" emptyDescription="마음에 드는 게시물을 즐겨찾기에 담아보세요.">
        {!loading && items.length > 0 ? (
          <div className="space-y-3">
            {items.map((item) => <ContentListItem key={item.id} title={item.title} meta={`작성자 ${item.nickname || "-"}${item.date ? ` · ${String(item.date).split("T")[0].replace(/-/g, ".")}` : ""}`} onClick={() => navigate(`/Community/CommunityDetail/${item.board_id}`)} onRemove={() => removeItem(item.id, item.board_id)} removeLabel="해제" />)}
          </div>
        ) : null}
      </MypageState>
    </MypageShell>
  );
}

export default MyFavorite;
