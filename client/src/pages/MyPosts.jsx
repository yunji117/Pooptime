import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ContentListItem, MypageShell, MypageState } from "../components/MypageShell";
import { invalidateCommunityPosts } from "../data/communityPosts";

const formatDate = (value) => value
  ? String(value).split("T")[0].replace(/-/g, ".")
  : "";

function MyPosts() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState([]);

  useEffect(() => {
    let isMounted = true;

    fetch("/api/community/user/posts", { credentials: "include" })
      .then(async (response) => {
        if (response.status === 401) {
          navigate("/Login", { replace: true });
          return null;
        }
        if (!response.ok) throw new Error("내가 쓴 글 조회 실패");
        return response.json();
      })
      .then((result) => {
        if (isMounted && result?.success) setItems(result.items || []);
      })
      .catch((error) => console.error(error))
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => { isMounted = false; };
  }, [navigate]);

  const deletePost = async (post) => {
    if (!window.confirm(`“${post.title}” 글을 삭제할까요?\n삭제한 글은 복구할 수 없어요.`)) return;

    try {
      const response = await fetch(`/api/community/delete/${post.board_id}`, {
        method: "DELETE",
        credentials: "include",
      });

      if (response.status === 401) {
        navigate("/Login", { replace: true });
        return;
      }
      if (!response.ok) throw new Error("게시글 삭제 실패");

      setItems((current) => current.filter((item) => item.board_id !== post.board_id));
      invalidateCommunityPosts();
    } catch (error) {
      console.error(error);
      window.alert("게시글을 삭제하지 못했어요. 잠시 후 다시 시도해 주세요.");
    }
  };

  return (
    <MypageShell eyebrow="MY POSTS" title="내가 쓴 글" description="커뮤니티에 작성한 글을 확인하고 관리할 수 있어요.">
      <MypageState loading={loading} emptyTitle="아직 작성한 글이 없어요" emptyDescription="커뮤니티에서 첫 번째 이야기를 남겨보세요.">
        {!loading && items.length > 0 ? (
          <div className="space-y-3">
            {items.map((item) => (
              <ContentListItem
                key={item.board_id}
                title={item.title}
                meta={formatDate(item.date)}
                onClick={() => navigate(`/Community/CommunityDetail/${item.board_id}`)}
                onRemove={() => deletePost(item)}
                removeLabel="삭제하기"
              />
            ))}
          </div>
        ) : null}
      </MypageState>
    </MypageShell>
  );
}

export default MyPosts;
