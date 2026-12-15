import { MypageShell } from "../components/MypageShell";

const sections = [
  { title: "1. 수집하는 개인정보", content: "회원가입과 서비스 이용 과정에서 아이디, 비밀번호, 닉네임, 이메일, 생년월일 및 성별 정보를 수집할 수 있습니다. 간편 로그인 이용 시에는 해당 제공자가 허용한 식별 정보와 프로필 정보를 전달받습니다." },
  { title: "2. 개인정보의 이용 목적", content: "회원 식별과 로그인, 계정 보호, 서비스 제공, 퀴즈 및 커뮤니티 활동 기록 관리, 문의 처리와 서비스 개선을 위해 개인정보를 이용합니다." },
  { title: "3. 보유 및 이용 기간", content: "회원 탈퇴 시 개인정보는 지체 없이 삭제합니다. 다만 관계 법령에 따라 보관할 의무가 있거나 분쟁 처리에 필요한 정보는 해당 기간 동안 별도로 보관할 수 있습니다." },
  { title: "4. 제3자 제공 및 처리 위탁", content: "서비스는 원칙적으로 이용자의 동의 없이 개인정보를 외부에 제공하지 않습니다. 로그인, 이메일 인증, 데이터 저장 등 서비스 운영에 필요한 외부 서비스를 사용하는 경우에는 필요한 범위에서만 정보를 처리합니다." },
  { title: "5. 이용자의 권리", content: "이용자는 언제든 자신의 개인정보를 조회하거나 정정을 요청할 수 있으며, 회원 탈퇴를 통해 개인정보 삭제를 요청할 수 있습니다. 관련 문의는 마이페이지의 고객센터를 이용해 주세요." },
  { title: "6. 개인정보 보호", content: "서비스는 접근 권한 관리와 안전한 통신 등 개인정보 보호에 필요한 조치를 적용하며, 개인정보를 서비스 제공 목적 범위 안에서만 취급합니다." },
];

function PrivacyPolicy() {
  return (
    <MypageShell eyebrow="PRIVACY POLICY" title="개인정보 처리방침" description="Pooptime이 개인정보를 어떻게 수집하고 이용하는지 안내합니다.">
      <section className="rounded-[2rem] border border-stone-200 bg-white p-5 shadow-[0_18px_45px_-42px_rgba(61,38,31,0.55)] sm:p-8">
        <div className="rounded-2xl bg-(--brand-50) px-4 py-3 text-xs font-semibold text-(--brand-700)">시행일: 2026년 12월 15일</div>
        <p className="mt-5 break-keep text-sm leading-7 text-(--text-600)">Pooptime은 이용자의 개인정보를 중요하게 생각하며, 필요한 정보만 수집하고 안전하게 관리하기 위해 노력합니다.</p>
        <div className="mt-7 divide-y divide-stone-100">
          {sections.map((section) => (
            <article key={section.title} className="py-6 first:pt-0 last:pb-0">
              <h2 className="break-keep text-base font-bold text-(--text-900)">{section.title}</h2>
              <p className="mt-3 break-keep text-sm leading-7 text-(--text-600)">{section.content}</p>
            </article>
          ))}
        </div>
        <div className="mt-8 rounded-2xl border border-(--brand-100) p-4">
          <p className="text-xs font-bold text-(--brand-600)">개인정보 관련 문의</p>
          <p className="mt-2 break-keep text-sm leading-6 text-(--text-600)">마이페이지의 고객센터에서 문의를 남겨주시면 확인 후 안내해 드립니다.</p>
        </div>
      </section>
    </MypageShell>
  );
}

export default PrivacyPolicy;
