import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import "./MyPage.css"

// [이슈해결] 마이페이지 조회 화면 — 인증 토큰으로 내 계정 정보(이름·이메일·주소)를 불러와 보여 주고 정보 수정 화면(`/mypage/edit`)으로 이동시킴
function MyPage() {
  // 서버에서 조회한 사용자 프로필 정보 (불러오기 전에는 `null`)
  const [user, setUser] = useState(null)
  // 정보 수정 화면으로 이동하기 위한 화면 전환 도구
  const navigate = useNavigate()

  // [이슈해결] 화면 최초 진입 시 저장된 JWT 토큰을 담아 내 정보 조회 API를 호출하고 응답 데이터를 상태에 반영함
  useEffect(() => {
    const token = localStorage.getItem("token")

    fetch("/api/mypage", {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      }
    })
      .then((response) => response.json())
      .then((data) => {
        setUser(data)
      })
      .catch((error) => console.error("MyPage fetch error:", error))
  }, [])

  return (
    <div className="mypage-wrapper">
      <div className="mypage-card">
        <h1 className="mypage-title">마이페이지</h1>

        {/* [이슈해결] 사용자 정보가 도착하기 전에는 로딩 문구를 띄워 `user`가 `null`일 때 하위 속성에 접근해 화면이 깨지는 것을 막음 */}
        {user ? (
          <div className="mypage-content">
            <div className="info-group">
              <span className="info-label">이름</span>
              {/* [이슈해결] 백엔드 응답 필드명이 `userName` 또는 `name`으로 달라도 이름이 누락되지 않게 둘 다 대응 */}
              <div className="info-box">{user.userName || user.name}</div>
            </div>

            <div className="info-group">
              <span className="info-label">이메일</span>
              <div className="info-box">{user.email}</div>
            </div>

            <div className="info-group">
              <span className="info-label">주소</span>
              {/* 주소가 비어 있을 때 빈칸 대신 기본 안내 문구를 보여 줘 미입력 상태를 구분 */}
              <div className="info-box">
                {user.address || "등록된 주소가 없습니다."}
              </div>
            </div>

            {/* 내 정보 수정 화면(`/mypage/edit`)으로 이동 */}
            <button
              className="btn-edit-action"
              onClick={() => navigate("/mypage/edit")}
            >
              정보 수정하기
            </button>
          </div>
        ) : (
          <p className="loading-text">사용자 정보를 불러오는 중입니다...</p>
        )}
      </div>
    </div>
  )
}

export default MyPage
