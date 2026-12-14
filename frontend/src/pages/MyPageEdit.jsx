import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import DaumPostcode from "react-daum-postcode"
import "./MyPageEdit.css"

// [이슈해결] 마이페이지 수정·회원 탈퇴 화면 — 기존 내 정보를 불러와 폼에 채우고, 도로명 주소 상세(법정동·건물명) 조합, 선택적 비밀번호 변경(`PUT`), 탈퇴 시 토큰 삭제(`DELETE`)를 처리함
function MyPageEdit() {
  // 수정 폼 상태 (비밀번호는 변경할 때만 입력하도록 초기값을 빈 문자열로 둠)
  const [user, setUser] = useState({
    name: "",
    email: "",
    address: "",
    password: ""
  })
  // 주소 검색 팝업(`DaumPostcode`) 표시 여부
  const [isAddressOpen, setIsAddressOpen] = useState(false)
  // 수정 완료 또는 탈퇴 후 화면 이동을 위한 화면 전환 도구
  const navigate = useNavigate()

  // [이슈해결] 화면 최초 진입 시 저장된 토큰으로 내 정보를 불러오고, 이름 필드명 차이(`userName`/`name`)와 빈 값 폴백을 맞춰 입력칸에 채움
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
        console.log("불러온 마이페이지 데이터:", data)
        setUser({
          name: data.userName || data.name || "",
          email: data.email || "",
          address: data.address || "",
          password: ""
        })
      })
      .catch((err) => console.error("마이페이지 정보 조회 에러:", err))
  }, [])

  // [이슈해결] 카카오 주소 선택 완료 핸들러 — 도로명(`R`) 선택 시 법정동명(`bname`)과 건물명(`buildingName`)을 괄호로 덧붙여 완성된 주소를 반영하고 검색창을 닫음
  const handleCompleteAddress = (data) => {
    let fullAddress = data.address
    let extraAddress = ""

    if (data.addressType === "R") {
      if (data.bname !== "") {
        extraAddress += data.bname
      }
      if (data.buildingName !== "") {
        extraAddress += extraAddress !== "" ? `, ${data.buildingName}` : data.buildingName
      }
      fullAddress += extraAddress !== "" ? ` (${extraAddress})` : ""
    }

    setUser((prevUser) => ({
      ...prevUser,
      address: fullAddress
    }))

    setIsAddressOpen(false)
  }

  // [이슈해결] 내 정보 수정(`PUT`) — 새 비밀번호를 입력하지 않았을 때는 `password` 키를 빼고 보내 기존 비밀번호가 빈 값으로 덮어써지는 것을 막으며, 서버 오류 메시지도 함께 안내함
  const handleUpdate = () => {
    const token = localStorage.getItem("token")

    // 비밀번호 미입력 시 페이로드에서 제외해 기존 비밀번호 유지 의도를 명확히 전달
    const updatePayload = {
      name: user.name,
      email: user.email,
      address: user.address
    }

    if (user.password && user.password.trim() !== "") {
      updatePayload.password = user.password
    }

    fetch("/api/mypage", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(updatePayload)
    })
      .then(async (response) => {
        if (response.ok) {
          alert("수정이 완료되었습니다!")
          navigate("/mypage")
        } else {
          // 오류 응답 본문이 JSON이 아니어도 `catch(() => null)`로 파싱 실패를 막음
          const errorData = await response.json().catch(() => null)
          alert(
            `수정에 실패했습니다. ${
              errorData?.message ? "(" + errorData.message + ")" : ""
            }`
          )
        }
      })
      .catch((error) => console.error("Update error:", error))
  }

  // [이슈해결] 회원 탈퇴(`DELETE`) — 확인창(`confirm`)으로 실수 탈퇴를 막고, 탈퇴 성공 시 로컬 스토리지의 로그인 토큰을 지운 뒤 홈 화면(`/`)으로 이동함
  const handleDelete = () => {
    if (!window.confirm("정말로 탈퇴하시겠습니까?")) return

    const token = localStorage.getItem("token")

    fetch("/api/mypage", {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      }
    })
      .then((response) => {
        if (response.ok) {
          alert("회원 탈퇴가 완료되었습니다.")
          localStorage.removeItem("token") // 탈퇴 시 토큰 파기
          navigate("/")
        } else {
          alert("탈퇴 처리에 실패했습니다.")
        }
      })
      .catch((error) => console.error("Delete error:", error))
  }

  return (
    <div className="mypage-container">
      <h1 className="mypage-title">마이페이지 수정</h1>

      {user && (
        <>
          <div className="input-group">
            {/* 이름 입력 항목 */}
            <div className="input-field">
              <label className="input-label">이름</label>
              <input
                type="text"
                className="mypage-input"
                placeholder="이름을 입력하세요"
                value={user.name || ""}
                onChange={(e) =>
                  setUser({
                    ...user,
                    name: e.target.value
                  })
                }
              />
            </div>

            {/* 비밀번호 입력 항목 (공백으로 두면 기존 비밀번호 유지) */}
            <div className="input-field">
              <label className="input-label">비밀번호 (변경 시에만 입력)</label>
              <input
                type="password"
                className="mypage-input"
                placeholder="새 비밀번호를 입력하세요"
                value={user.password || ""}
                onChange={(e) =>
                  setUser({
                    ...user,
                    password: e.target.value
                  })
                }
              />
            </div>

            {/* 이메일 입력 항목 */}
            <div className="input-field">
              <label className="input-label">이메일</label>
              <input
                type="email"
                className="mypage-input"
                placeholder="이메일을 입력하세요"
                value={user.email || ""}
                onChange={(e) =>
                  setUser({
                    ...user,
                    email: e.target.value
                  })
                }
              />
            </div>

            {/* 주소 입력 항목 + 주소 검색 팝업 토글 버튼 */}
            <div className="input-field">
              <label className="input-label">주소</label>
              <div className="address-input-wrapper">
                <input
                  type="text"
                  className="mypage-input address-input"
                  placeholder="주소를 검색하세요"
                  value={user.address || ""}
                  readOnly
                />
                <button
                  type="button"
                  className="btn-address-search"
                  onClick={() => setIsAddressOpen(!isAddressOpen)}
                >
                  {isAddressOpen ? "닫기" : "주소 검색"}
                </button>
              </div>

              {/* 주소 검색 팝업창 레이어 */}
              {isAddressOpen && (
                <div className="postcode-container">
                  <DaumPostcode onComplete={handleCompleteAddress} />
                </div>
              )}
            </div>
          </div>

          <div className="button-group">
            <button type="button" className="btn btn-update" onClick={handleUpdate}>
              수정 완료
            </button>

            <button type="button" className="btn btn-delete" onClick={handleDelete}>
              회원 탈퇴
            </button>
          </div>
        </>
      )}
    </div>
  )
}

export default MyPageEdit
