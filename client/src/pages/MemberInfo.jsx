import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { MypageShell } from "../components/MypageShell";

function MemberInfo() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [info, setInfo] = useState({
    user_id: sessionStorage.getItem("user_id") || "",
    user_nick: sessionStorage.getItem("user_nick") || "",
    email: sessionStorage.getItem("user_email") || "",
    created_at: "",
  });

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return "-";
    const yy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, "0");
    const dd = String(date.getDate()).padStart(2, "0");
    return `${yy}.${mm}.${dd}`;
  };

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await fetch("http://localhost:8080/auth/profile", {
          credentials: "include",
        });

        if (response.status === 401) {
          navigate("/Login");
          return;
        }

        const result = await response.json();
        if (result?.success) {
          setInfo(result.user);
        }
      } catch (err) {
        console.error("회원정보 조회 실패", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [navigate]);

  const rows = [
    ["아이디", info.user_id || "-"],
    ["닉네임", info.user_nick || "-"],
    ["이메일", info.email || "-"],
    ["가입일", formatDate(info.created_at)],
  ];

  return (
    <MypageShell eyebrow="ACCOUNT" title="회원정보" description="가입할 때 입력한 계정 정보를 확인할 수 있어요.">
      {loading ? (
        <div className="h-64 animate-pulse rounded-[2rem] bg-white" />
      ) : (
        <section className="overflow-hidden rounded-[2rem] border border-stone-200 bg-white p-2 shadow-[0_18px_45px_-42px_rgba(61,38,31,0.55)] sm:p-3">
          <div className="flex items-center gap-4 rounded-3xl bg-(--brand-50) p-5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-(--brand-600) text-lg font-bold text-white">{(info.user_nick || "P").slice(0, 1)}</div>
            <div><p className="font-bold">{info.user_nick || "회원"}님</p><p className="mt-1 text-xs text-(--text-600)">Pooptime 회원 계정</p></div>
          </div>
          <dl className="px-4 py-2 sm:px-5">
            {rows.map(([label, value], index) => (
              <div key={label} className={`flex items-start justify-between gap-5 py-4 ${index < rows.length - 1 ? "border-b border-stone-100" : ""}`}>
                <dt className="shrink-0 text-sm text-(--text-600)">{label}</dt>
                <dd className="min-w-0 break-all text-right text-sm font-semibold text-(--text-900)">{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
    </MypageShell>
  );
}

export default MemberInfo;
