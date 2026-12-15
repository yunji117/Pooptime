import { useState } from "react";
import DetailModal from "../components/DetailModal";

function Terms({ nextHandle }) {
  const [allChecked, setAllChecked] = useState(false);
  const [privacyChecked, setPrivacyChecked] = useState(false);
  const [termsChecked, setTermsChecked] = useState(false);
  const [modalContent, setModalContent] = useState(null);

  const handleAllChecked = () => {
    const checked = !allChecked;
    setAllChecked(checked);
    setPrivacyChecked(checked);
    setTermsChecked(checked);
  };
  const handlePrivacyChecked = () => {
    const checked = !privacyChecked;
    setPrivacyChecked(checked);
    setAllChecked(checked && termsChecked);
  };
  const handleTermsChecked = () => {
    const checked = !termsChecked;
    setTermsChecked(checked);
    setAllChecked(checked && privacyChecked);
  };
  const showDetail = (title) => setModalContent(
    <div>
      <h3 className="mb-3 text-base font-bold">{title}</h3>
      <p className="text-sm leading-6 text-stone-600">여기에 {title}의 자세한 내용이 들어갑니다.</p>
    </div>
  );

  const canContinue = privacyChecked && termsChecked;

  return (
    <div>
      <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-(--brand-200) bg-(--brand-50) px-4 py-4 transition hover:border-(--brand-300)">
        <input className="h-5 w-5 shrink-0 accent-(--brand-600)" type="checkbox" checked={allChecked} onChange={handleAllChecked} />
        <span className="min-w-0 break-keep">
          <span className="block text-sm font-bold text-(--text-900)">약관 전체 동의</span>
          <span className="mt-0.5 block text-xs leading-5 text-(--text-600)">필수 약관에 한 번에 동의해요.</span>
        </span>
      </label>

      <div className="mt-4 overflow-hidden rounded-2xl border border-stone-200 bg-white">
        <div className="flex items-center gap-2 border-b border-stone-100 px-3.5 py-4 sm:px-4">
          <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5">
            <input className="h-4 w-4 shrink-0 accent-(--brand-600)" type="checkbox" checked={privacyChecked} onChange={handlePrivacyChecked} />
            <span className="whitespace-nowrap text-xs font-medium sm:text-sm">
              개인정보 수집·이용 <b className="text-(--brand-600)">(필수)</b>
            </span>
          </label>
          <button type="button" className="shrink-0 whitespace-nowrap rounded-lg px-1.5 py-1 text-xs font-semibold text-stone-500 hover:bg-stone-100" onClick={() => showDetail("개인정보 수집 및 이용 안내")}>자세히</button>
        </div>
        <div className="flex items-center gap-2 px-3.5 py-4 sm:px-4">
          <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5">
            <input className="h-4 w-4 shrink-0 accent-(--brand-600)" type="checkbox" checked={termsChecked} onChange={handleTermsChecked} />
            <span className="whitespace-nowrap text-xs font-medium sm:text-sm">
              서비스 이용약관 <b className="text-(--brand-600)">(필수)</b>
            </span>
          </label>
          <button type="button" className="shrink-0 whitespace-nowrap rounded-lg px-1.5 py-1 text-xs font-semibold text-stone-500 hover:bg-stone-100" onClick={() => showDetail("서비스 이용약관")}>자세히</button>
        </div>
      </div>

      <p className="mt-3 break-keep text-xs leading-5 text-stone-500">필수 약관에 모두 동의해 주세요.</p>
      <button type="button" disabled={!canContinue} className={`mt-7 flex w-full justify-center rounded-xl px-4 py-3.5 text-sm font-bold transition ${canContinue ? "bg-(--brand-600) text-white shadow-lg shadow-(--brand-200) hover:-translate-y-0.5 hover:bg-(--brand-700)" : "cursor-not-allowed bg-stone-100 text-stone-400"}`} onClick={nextHandle}>
        동의하고 계속하기
      </button>

      <DetailModal isOpen={modalContent !== null} onClose={() => setModalContent(null)}>{modalContent}</DetailModal>
    </div>
  );
}

export default Terms;
