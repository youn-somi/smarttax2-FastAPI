import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./Customer.css";

// [이슈해결] 신규 거래처 입력 화면 — 사업자번호 중복·국세청 등록 여부 검증을 거친 뒤 인증 토큰과 함께 서버에 거래처를 등록함
function Customer() {
  // 등록 완료 또는 취소 시 거래처 목록 화면(`/customers`)으로 이동하기 위한 화면 전환 도구
  const navigate = useNavigate();

  // 거래처 기본 정보 입력값 상태들
  const [companyName, setCompanyName] = useState("");
  const [ceoName, setCeoName] = useState("");
  const [businessNumber, setBusinessNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [email, setEmail] =useState("");
  const [managerName, setManagerName] = useState("");
  // [이슈해결] 중복확인 통과 여부를 별도 상태로 관리해 확인 없이 무턱대고 거래처가 등록되는 것을 막음
  const [businessNumberChecked, setBusinessNumberChecked] = useState(false)
  // 사업자번호 안내 문구 상태 (현재 화면 렌더링에는 미연결 상태)
  const [businessNumberMessage, setBusinessNumberMessage] =useState("")
    

  // [이슈해결] 주소 찾기 함수 — 카카오(`window.kakao`)와 다음(`window.daum`) 우편번호 객체 중 불러온 쪽을 우선 사용하고, 스크립트 미로딩 시 안내 얼럿으로 막음
  function findAddress() {
    const Postcode = window.kakao?.Postcode || window.daum?.Postcode;

    if (!Postcode) {
      alert("주소 검색 스크립트가 아직 로드되지 않았습니다. 잠시 후 다시 시도해 주세요.");
      return;
    }

    // 주소 선택 완료 시 도로명 주소(`R`) 우선, 아니면 지번 주소로 자동 채움
    new Postcode({
      oncomplete: function (data) {
        let selectedAddress =
          data.userSelectedType === "R" ? data.roadAddress : data.jibunAddress;

        setAddress(selectedAddress);
      },
    }).open();
  }

  // [이슈해결] 사업자번호 중복·유효 확인 — 빈 값과 기등록 번호를 걸러 내고, 백엔드(국세청 조회 연계)에서 오류 응답이 오면 안내 메시지를 띄움
  async function checkBusinessNumber() {
    if(businessNumber === "") {
      alert("사업자번호를 먼저 입력해주세요.")
      return
    } try {
      const response =  await axios.get(
        "/api/customers/check-businessNumber?businessNumber=" + businessNumber)
      if(response.data === true ) {
        setBusinessNumberChecked(false)
        alert("이미 등록된 사업자번호입니다.")
      }  else {
        setBusinessNumberChecked(true)
        alert("사용 가능한 사업자번호입니다.")
      }
    }
       catch (error) {
        // 서버가 내려준 구체적 실패 사유가 있으면 우선 보여 주고, 없으면 기본 안내 문구 표시 (참고: 실패 시 `businessNumberChecked`가 false로 유지되는지 점검 권장)
        const msg = error.response && error.response.data ? error.response.data:"없는 사업자번호입니다."
        alert(msg)
      }
    }
    
  

  // [이슈해결] 거래처 저장 — 사업자번호 입력 및 중복확인 완료 여부를 먼저 검사한 뒤, 저장된 JWT 토큰을 헤더에 실어 등록 API를 호출하고 목록으로 이동함
  async function saveCustomer() {
    if(businessNumber === "" ) {
      alert("사업자번호를 입력해주세요.")
      return
    }
    if(!businessNumberChecked) {
      alert("사업자번호 중복확인을 해주세요.")
      return
    }
    try {
      const token = localStorage.getItem("token");

      await axios.post(
        "/api/customers",
        {
          companyName: companyName,
          ceoName: ceoName,
          businessNumber: businessNumber,
          phone: phone,
          address: address,
          email: email,
          managerName: managerName,
        },
        {
          // 인증이 필요한 거래처 등록 API 요청에 로그인 토큰을 담아 보냄
          headers: {
            Authorization: "Bearer " + token,
          },
        }
      );

      navigate("/customers");
    } catch (error) {
      console.log("거래처 등록 실패:", error);
      alert("거래처 등록 중 오류가 발생했습니다.");
    }
  }

  return (
    <div className="customer-page">
      <div className="customer-card">
        <p className="customer-small-title">SMART TAX</p>

        <h1>거래처 등록</h1>

        <p className="customer-subtitle">거래처 정보를 입력하세요.</p>

        <div className="customer-form">
          <div className="customer-group">
            <label>회사명</label>
            <input
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
            />
          </div>

          <div className="customer-group">
            <label>대표자명</label>
            <input
              type="text"
              value={ceoName}
              onChange={(e) => setCeoName(e.target.value)}
            />
          </div>

          <div className="customer-group">
            <label>사업자번호</label>
             <div className="address-row">
            {/* [점검 포인트] 중복확인 통과 후 사업자번호 입력값을 바꿔도 `businessNumberChecked`가 초기화되지 않으므로 변경 시 false로 되돌리는 처리 검토 필요 */}
            <input
              type="text"
              value={businessNumber}
              onChange={(e) => setBusinessNumber(e.target.value)}
            />
            <button
            type="button"
            className="address-search-button"
            onClick={checkBusinessNumber}
            > 
            중복확인
            </button>
          </div>
        </div>
          <div className="customer-group">
            <label>전화번호</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
          <div className="customer-group">
            <label>담당자명</label>
            <input
            type="text"
            value={managerName}
            onChange={(e) => setManagerName(e.target.value)}
            />
          </div>
            <div className="customer-group">
              <label>세금계산서용 이메일</label>
              <input
              type="email"
              value={email}
              onChange={(e)=> setEmail(e.target.value)}
              />
              
            </div>
          
          <div className="customer-group full">
            <label>주소</label>
            <div className="address-row">
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
              <button
                type="button"
                className="address-search-button"
                onClick={findAddress}
              >
                주소 찾기
              </button>
            </div>
          </div>
        </div>

        <div className="customer-actions">
          <button
            type="button"
            className="customer-save-button"
            onClick={saveCustomer}
          >
            등록하기
          </button>

          <button
            type="button"
            className="customer-cancel-button"
            onClick={() => navigate("/customers")}
          >
            취소
          </button>
        </div>
      </div>
    </div>
  );
}

export default Customer;
