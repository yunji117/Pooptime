function FindAccount({setAutoLogin}){
  // 자동 로그인
  // 아이디 / 비밀번호 찾기

  return(
    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs">
      <label className="flex cursor-pointer items-center gap-1.5 py-2 text-(--text-600)">
        <input type="checkbox"
          className="accent-(--brand-600)"
          onChange={(e)=>setAutoLogin(e.target.checked)}></input>
        자동 로그인
      </label>
      <ul className="flex gap-2 py-2 text-(--text-600)">
        <li className="cursor-pointer">아이디 찾기</li>
        <li>|</li>
        <li className="cursor-pointer">비밀번호 찾기</li>
      </ul>
    </div>
  )
}

export default FindAccount;