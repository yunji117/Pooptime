import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ContentListItem, MypageShell, MypageState } from "../components/MypageShell";

function MyViewedContent() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState([]);

  const fetchViewed = async () => {
    try {
      const response = await fetch("http://localhost:8080/community/viewed", {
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
      console.error("내가 본 컨텐츠 조회 실패", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchViewed();
  }, []);

  const removeItem = async (id) => {
    try {
      await fetch(`http://localhost:8080/community/viewed/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      setItems((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      console.error("기록 삭제 실패", err);
    }
  };

  return (
    <MypageShell eyebrow="RECENTLY VIEWED" title="최근 본 콘텐츠" description="최근 30일 동안 열람한 게시물을 확인할 수 있어요.">
      <MypageState loading={loading} emptyTitle="최근 본 콘텐츠가 없어요" emptyDescription="커뮤니티의 게시물을 열어보면 이곳에서 다시 찾을 수 있어요.">
        {!loading && items.length > 0 ? (
          <div className="space-y-3">
            {items.map((item) => <ContentListItem key={item.id} title={item.title} meta={item.date ? String(item.date).split("T")[0].replace(/-/g, ".") : ""} onClick={() => navigate(`/Community/CommunityDetail/${item.board_id}`)} onRemove={() => removeItem(item.id)} removeLabel="기록 삭제" />)}
          </div>
        ) : null}
      </MypageState>
    </MypageShell>
  );
}

export default MyViewedContent;
