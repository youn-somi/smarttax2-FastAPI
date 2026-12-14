import { useState } from "react" 
import { useNavigate } from "react-router-dom" 
import DaumPostcode from "react-daum-postcode" 
import "./Signup.css" 

// [이슈해결] 회원가입 화면 — 아이디 중복확인(비불리언·HTML 오류 응답 방어), 비밀번호 일치 및 규칙 검증, 이메일 아이디·도메인 조합, 주소 검색 및 가입 완료 후 로그인 화면(`/login`) 이동을 처리함
function Signup() { 
  // 회원가입 폼 입력 상태 (비밀번호 확인 필드는 검증용으로만 사용하고 서버 전송 시 `formData`와 함께 넘김)
  const [formData, setFormData] = useState({ 
    userId: "", 
    password: "", 
    confirmPassword: "",
    name: "", 
    email: "", 
    address: "" 
  }) 
  // 주소 검색 팝업(`DaumPostcode`) 열림 여부
  const [isAddressOpen, setIsAddressOpen] = useState(false) 
  // [이슈해결] 아이디 중복확인 통과 여부 (중복확인 전·실패·아이디 변경 시 `false`로 초기화)
  const [userIdChecked, setUserIdChecked] = useState(false) 
  // 아이디 중복확인 안내 문구 상태
  const [userIdMessage, setUserIdMessage] = useState("") 
  // 가입 완료 후 로그인 화면(`/login`)으로 이동하기 위한 화면 전환 도구
  const navigate = useNavigate() 
  // 이메일 앞부분(`emailLocal`), 도메인(`emailDomain`), 직접입력 모드(`isCustomDomain`) 상태
  const [emailDomain, setEmailDomain] = useState("naver.com")
  const [emailLocal, setEmailLocal] = useState("")
  const [isCustomDomain, setIsCustomDomain] = useState(false)
 
  // [이슈해결] 아이디 중복확인 — 빈 입력을 먼저 막고, HTTP 오류나 `"true"`/`"false"`가 아닌 응답(예: 로그인 페이지 HTML 반환 등)이 와도 예외로 잡아 오동작을 막음
  const handleCheckUserId = () => { 
    if (formData.userId === "") { 
      alert("아이디를 먼저 입력해주세요.") 
      return 
    } 
 
    fetch(`/api/users/check-userId?userId=${encodeURIComponent(formData.userId)}`) 
      .then((res) => {
        if (!res.ok) {
          throw new Error("서버 응답 오류: " + res.status)
        }
        return res.text()
      })
      .then((text) => { 
        const value = text.trim()
        // 서버가 예상한 불리언 문자열(`"true"` / `"false"`)이 아니면 오류로 처리
        if (value !== "true" && value !== "false") {
          throw new Error("예상치 못한 응답: " + value.slice(0, 50))
        }
        if (value === "true") { 
          setUserIdChecked(false) 
          setUserIdMessage("이미 사용 중인 아이디입니다.") 
          alert("이미 사용 중인 아이디입니다.") 
        } else { 
          setUserIdChecked(true) 
          setUserIdMessage("사용 가능한 아이디입니다.") 
          alert("사용 가능한 아이디입니다.") 
        } 
      }) 
      .catch((err) => {
        console.error("check error:", err)
        setUserIdChecked(false)
        alert("중복확인에 실패했습니다. 잠시 후 다시 시도해 주세요.")
      }) 
  } 
 
  // [이슈해결] 입력값 변경 핸들러 — 아이디(`userId`)가 바뀌면 기존 중복확인 통과 상태를 초기화해 다른 아이디로 가입하는 실수를 막음
  const handleChange = (e) => { 
    const { name, value } = e.target 
 
    if (name === "userId") { 
      setUserIdChecked(false) 
      setUserIdMessage("") 
    } 
    setFormData((prev) => ({ 
      ...prev, 
      [name]: value 
    })) 
  } 

  // [이슈해결] 이메일 도메인 선택 핸들러 — "직접입력" 선택 시 직접 입력칸을 열려 하고, 그 외에는 선택된 도메인으로 고정 (참고: "직접입력" 시 `setIsCustomDomain(true)` 및 `setEmailDomain("")` 세터명 오타 점검 필요)
  const handleDomainChange = (e) => {
    const value = e.target.value

    if (value === "직접입력") {
      // [점검 포인트] 현재 `setEmaillDomain` 오타와 `setIsCustomDomain(true)` 누락이 있으므로 직접입력 전환 시 상태 세터 점검 필요
      setEmaillDomain("")
    } else {
      setIsCustomDomain(false)
      setEmailDomain(value)
    }
  }
 
  // [이슈해결] 주소 선택 완료 핸들러 — 도로명(`R`) 선택 시 법정동명(`bname`)과 건물명(`buildingName`)을 붙여 완성된 주소를 저장하고 검색창을 닫음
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
 
    setFormData((prev) => ({ 
      ...prev, 
      address: fullAddress 
    })) 
 
    setIsAddressOpen(false) 
  } 
 
  // [이슈해결] 회원가입 제출 — 비밀번호 재입력 일치 여부와 8자 이상·특수문자 포함 규칙을 먼저 검증한 뒤, 이메일 앞부분과 도메인을 합쳐 가입 API(`POST`)로 전송함 (참고: `userIdChecked` 필수 여부 점검 권장)
  const handleSubmit = (e) => { 
    e.preventDefault() 
    if (formData.password !== formData.confirmPassword) {
      alert("비밀번호가 일치하지 않습니다.")
      return
    }
    const passwordRegex = /^(?=.*[!@#$%^&*])[A-Za-z\d!@#$%^&*]{8,}$/

    if (!passwordRegex.test(formData.password)) {
      alert("비밀번호는 8자 이상, 특수문자를 포함해야 합니다.")
      return
    }
    // 입력한 이메일 아이디와 도메인을 합쳐 백엔드 `email` 필드에 맞춤
    const fullEmail = `${emailLocal}@${emailDomain}`
 
    fetch("/api/users/signup", { 
      method: "POST", 
      headers: { 
        "Content-Type": "application/json" 
      }, 
      body: JSON.stringify({ ...formData, email: fullEmail }) 
    }) 
      .then((res) => { 
        if (res.ok) { 
          alert("회원가입이 완료되었습니다!") 
          navigate("/login") 
        } else { 
          alert("회원가입에 실패했습니다.") 
        } 
      }) 
      .catch((err) => console.error("Signup error:", err)) 
  } 

  return ( 
    <div className="signup-container"> 
      <h1>회원가입</h1> 
      <form onSubmit={handleSubmit}> 
        <div className="input-field"> 
          <label>아이디</label> 
          <input 
            type="text" 
            name="userId" 
            value={formData.userId} 
            onChange={handleChange} 
            required 
          /> 

          {/* 아이디 중복 여부 확인 버튼 */}
          <button type="button" onClick={handleCheckUserId}> 
            중복확인 
          </button> 

        </div> 
 
        <div className="input-field"> 
          <label>비밀번호</label> 
          <input 
            type="password" 
            name="password" 
            value={formData.password} 
            onChange={handleChange} 
            required 
          /> 
        </div>

        {/* 비밀번호 재입력 확인 필드 */}
        <div className="input-field">
          <label>비밀번호 확인 </label>
          <input 
            type="password" 
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            required
          />
        </div> 
 
        <div className="input-field"> 
          <label>이름</label> 
          <input 
            type="text" 
            name="name" 
            value={formData.name} 
            onChange={handleChange} 
            required 
          /> 
        </div> 
 
        {/* 이메일 앞부분 입력과 도메인 선택(또는 직접입력) 영역 */}
        <div className="input-field"> 
          <label>이메일</label> 
          <div className="email-wrapper">
            <input 
              type="text" 
              placeholder="이메일 앞부분"
              value={emailLocal}
              onChange={(e) => setEmailLocal(e.target.value)}
              required
            />
            <span>@</span>
            {isCustomDomain ? (
              <input
                type="text"
                placeholder="도메인 입력"
                value={emailDomain}
                onChange={(e) => setEmailDomain(e.target.value)}
                required
              />
            ) : (
              <select 
                value={emailDomain}
                onChange={handleDomainChange}
              > 
                <option value="naver.com">naver.com</option>
                <option value="gmail.com">gmail.com</option>
                <option value="daum.net">daum.net</option>
                <option value="kakao.com">kakao.com</option>
                <option value="직접입력">직접입력</option>
              </select>
            )}
          </div>
        </div> 
 
        {/* 우편번호 검색으로 주소를 선택하는 영역 */}
        <div className="input-field"> 
          <label>주소</label> 
          <div className="address-wrapper"> 
            <input 
              type="text" 
              name="address" 
              value={formData.address} 
              readOnly 
              placeholder="주소를 검색하세요" 
            /> 
            <button 
              type="button" 
              onClick={() => setIsAddressOpen(!isAddressOpen)} 
            > 
              {isAddressOpen ? "닫기" : "주소 검색"} 
            </button> 
          </div> 
 
          {isAddressOpen && ( 
            <div className="postcode-container"> 
              <DaumPostcode onComplete={handleCompleteAddress} /> 
            </div> 
          )} 
        </div> 
 
        <button type="submit" className="btn-submit"> 
          가입하기 
        </button> 
      </form> 
    </div> 
  ) 
} 
 
export default Signup
