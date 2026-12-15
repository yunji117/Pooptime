import {NaverBtn, GoogleBtn, KakaoBtn} from "oauth-btn";

function EasyLogin(){

  return(
    <div className="flex justify-center gap-3">
      <KakaoBtn shape="circle" className="h-12 w-12"/>
      <NaverBtn shape="circle" className="h-12 w-12"/>
      <GoogleBtn shape="circle" className="h-12 w-12" />
    </div>

  )
}

export default EasyLogin;