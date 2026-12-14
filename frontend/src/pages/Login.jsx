import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import "./Login.css";

// [이슈해결] 로그인 화면 — 아이디·비밀번호 검증 후 인증 토큰을 받아 다양한 응답 형태에 맞춰 정제·저장하고 메인 화면(`/main`)으로 이동함
function Login() {
  // 사용자가 입력한 로그인 아이디와 비밀번호 상태
  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");

  // 로그인 성공 시 메인 화면(`/main`)으로 이동하기 위한 화면 전환 도구
  const navigate = useNavigate();

  // [이슈해결] 로그인 요청 처리 — 빈 입력값을 먼저 막고, 서버가 문자열·`token`·`accessToken` 중 어떤 형태로 토큰을 줘도 추출하며 `Bearer ` 접두사나 `"undefined"` 문자열을 걸러내 안전하게 저장함
  async function login() {
    if (!userId || !password) {
      alert("아이디와 비밀번호를 입력해주세요.");
      return;
    }

    try {
      const response = await axios.post(
        "/api/users/login",
        {
          userId: userId,
          password: password,
        }
      );

      console.log("로그인 응답 데이터:", response.data);

      // [이슈해결] 백엔드 응답 포맷이 달라도 토큰을 놓치지 않도록 문자열, `token`, `accessToken` 순으로 추출
      let token =
        typeof response.data === "string"
          ? response.data
          : response.data?.token || response.data?.accessToken;

      // [이슈해결] 유효한 토큰이 있을 때만 저장해 `"undefined"` 문자열 저장 및 빈 토큰으로 메인 화면 진입하는 문제를 막음
      if (token && token !== "undefined") {
        // 요청 헤더에 `Bearer `를 일관되게 붙이기 위해 응답에 이미 포함된 `Bearer ` 문구를 제거하고 앞뒤 공백을 정리
        token = token.replace("Bearer ", "").trim();

        localStorage.setItem("token", token);
        console.log("저장된 토큰:", localStorage.getItem("token"));

        navigate("/main");
      } else {
        alert("로그인은 성공했으나 토큰을 받아오지 못했습니다.");
      }
    } catch (error) {
      console.error("로그인 에러:", error);
      alert("아이디 또는 비밀번호가 올바르지 않습니다.");
    }
  }

  return (
    <div className="login-page">
      {/* 좌측 로그인·계정 화면 공통 일러스트 영역 */}
      <div className="login-left">
        <img
          src="/images/login_left_illustration.png"
          alt="login"
          className="login-image"
        />
      </div>

      <div className="login-right">
        <div className="login-card">
          <h1 className="logo">SmartTax</h1>

          <p className="sub-title">세금계산서 관리 시스템</p>

          <div className="input-box">
            <label>아이디</label>
            <input
              type="text"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
            />
          </div>

          <div className="input-box">
            <label>비밀번호</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {/* 입력한 계정 정보로 로그인 요청 실행 */}
          <button className="login-btn" onClick={login}>
            로그인
          </button>

          {/* 신규 계정 생성 화면(`/signup`) 이동 링크 */}
          <div className="signup">
            계정이 없으신가요? <Link to="/signup">회원가입</Link>
          </div>
          {/* 아이디·비밀번호 찾기 화면 이동 링크 영역 */}
          <div className="find-links">
            <Link to="/find-id">아이디 찾기</Link>
            <Link to="/find-password">비밀번호 찾기</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
