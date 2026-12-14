import { useState } from "react"
import { Link } from "react-router-dom"
import axios from "axios"
import "./Login.css"

// [이슈해결] 아이디 찾기 화면 — 가입 이메일을 입력받아 서버에 조회를 요청하고, 마스킹된 아이디 결과를 화면에 보여 줌
function FindId() {
  // 사용자가 입력한 가입 이메일 주소
  const [email, setEmail] = useState("")
  // 서버에서 돌려준 가입 아이디(일부 마스킹된 값)
  const [foundId, setFoundId] = useState("")

  // [이슈해결] 아이디 조회 요청 — 이메일 미입력 시 얼럿으로 막고, 조회 실패 시 안내 메시지를 띄워 존재하지 않는 계정 조회를 처리함
  async function findId() {
    if (!email) {
      alert("이메일을 입력해주세요.")
      return
    }
    try {
      // [점검 포인트] 현재 POST 요청 본문에 `{ params: { email } }` 형태로 넘기고 있어 백엔드(@RequestBody 또는 @RequestParam)가 기대하는 파라미터 구조와 맞는지 확인 필요
      const response = await axios.post(
        "/api/users/find-id",
        { params: { email: email } }
      )

      setFoundId(response.data)

    } catch (error) {
      alert("해당 이메일로 가입된 아이디가 없습니다.")
    }
  }

  return (
    <div className="login-page">

      {/* 좌측 로그인·계정 화면 공통 일러스트 영역 */}
      <div className="login-left">
        <img
          src="/images/login_left_illustration.png"
          alt="find id"
          className="login-image"
        />
      </div>
      <div className="login-right">
        <div className="login-card">

          <h1 className="logo">SmartTax</h1>
          <p className="sub-title">아이디 찾기</p>

          <div className="input-box">
            <label>이메일</label>
            <input
              type="text"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

          </div>

          <button className="login-btn" onClick={findId}>
            확인
          </button>

          {/* [이슈해결] 조회 결과가 있을 때만 안내 문구를 노출해 초기 화면에 빈 아이디 줄이 뜨지 않게 함 */}
          {foundId && (
            <p className="sub-title">
              가입된 아이디: {foundId}
            </p>
          )}
          <div className="back-link-box">
            <Link to="/login">로그인으로 돌아가기 </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default FindId
