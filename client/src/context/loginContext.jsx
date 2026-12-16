import { createContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export const LoginContext = createContext();

export const LoginProvider = ({ children }) => {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(() => Boolean(sessionStorage.getItem("id")));
  const [isAuthReady, setIsAuthReady] = useState(false);

  useEffect(()=>{
    fetch("/api/auth/check",{
      credentials:"include",
    })
    .then((response) => {
      if (response.ok) {
        setIsLogin(true);
      } else {
        setIsLogin(false);
      }
    })
    .catch(() => setIsLogin(false))
    .finally(() => setIsAuthReady(true))
  },[])

  const logoutHandle = () => {
    alert("로그아웃 되었습니다.")
    sessionStorage.clear()
    navigate("/Quiz");
    setIsLogin(false);
  }

  const loginHandle = () => {
    setIsLogin(true);
    setIsAuthReady(true);
  }

  return (
    <LoginContext.Provider value={{ isLogin, isAuthReady, loginHandle, logoutHandle }}>
      {children}
    </LoginContext.Provider>
  )
}
