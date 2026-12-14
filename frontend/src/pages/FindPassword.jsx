import { useState } from "react"
import { Link } from "react-router-dom"
import axios from "axios"
import "./Login.css"

// [이슈해결] 비밀번호 찾기 화면 — 아이디와 이메일로 본인 확인 후 발급된 임시 비밀번호를 받아 화면에 표시함
function FindPassword() {
  // 사용자가 입력한 로그인 아이디
  const [userId, setUserId] = useState("")
  // 사용자가 입력한 가입 이메일
  const [email, setEmail] = useState("")
  // 서버에서 발급해 돌려준 임시 비밀번호
  const [tempPassword, setTempPassword] = useState("")

  // [이슈해결] 임시 비밀번호 발급 요청 — 아이디·이메일 누락을 먼저 막고, 일치하는 계정이 없으면 실패 안내 얼럿을 띄움
  async function findPassword() {
    if (!userId || !email) {
      alert("아이디와 이메일을 모두 입력해주세요.")
      return
    }
    try {
      // 아이디와 이메일을 JSON 본문으로 담아 임시 비밀번호 초기화·발급 API 호출
      const response = await axios.post(
        "/api/users/find-password",
        { userId: userId, email: email }
      )
      setTempPassword(response.data)

    } catch (error) {
      alert("아이디 또는 이메일이 일치하지 않습니다.")
    }
  }

  return (
    <div className="login-page">

      {/* 좌측 로그인·계정 화면 공통 일러스트 영역 */}
      <div className="login-left">
        <img
          src="/images/login_left_illustration.png"
          alt="find password"
          className="login-image"
        />
      </div>

      <div className="login-right">
        <div className="login-card">
          <h1 className="logo">SmartTax</h1>
          <p className="sub-title">비밀번호 찾기</p>

          <div className="input-box">
            <label>아이디</label>
            <input
              type="text"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
            />
          </div>

          <div className="input-box">
            <label>이메일</label>
            <input
              type="text"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <button className="login-btn" onClick={findPassword}>
            확인
          </button>
          {/* [이슈해결] 임시 비밀번호가 발급되었을 때만 안내 줄을 보여 주어 초기 화면에 빈 항목이 뜨지 않게 함 */}
          {tempPassword && (
            <p className="sub-title">
              임시 비밀번호: {tempPassword}
            </p>
          )}

          <div className="back-link-box">
            <Link to="/login">로그인으로 돌아가기 </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default FindPassword;
