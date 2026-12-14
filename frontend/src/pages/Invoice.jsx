import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import "./Invoice.css";

// [이슈해결] 세금계산서 등록·수정 화면 — 계산서 유형(일반/면세/영세율)별 세액·총금액 자동 계산, 번호 중복확인, 거래처 선택 시 공급자 정보 자동 채움, 신규/수정 분기 저장을 처리함
function Invoice() {
  // 저장 완료 후 세금계산서 목록 화면(`/invoice-list`)으로 이동하는 화면 전환 도구
  const navigate = useNavigate();

  // 공급자 정보 상태 (거래처 선택 시 자동 입력되며 주소 찾기 버튼으로 보완 가능)
  const [supplierName, setSupplierName] = useState("");
  const [supplierBusinessNumber, setSupplierBusinessNumber] = useState("");
  const [supplierCeoName, setSupplierCeoName] = useState("");
  const [supplierPhone, setSupplierPhone] = useState("");
  const [supplierAddress, setSupplierAddress] = useState("");

  // 계산서 본문·거래처·금액 관련 상태
  const [customerName, setCustomerName] = useState("");
  const [customerList, setCustomerList] = useState([]);
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [issueDate, setIssueDate] = useState("");
  const [supplyAmount, setSupplyAmount] = useState("");
  const [taxAmount, setTaxAmount] = useState("");
  const [totalAmount, setTotalAmount] = useState("");
  const [memo, setMemo] = useState("");
  // 계산서 과세 유형 기본값 (`GENERAL`: 일반과세, `TAX_FREE`: 면세, `ZERO_RATE`: 영세율)
  const [invoiceType, setInvoiceType] = useState("GENERAL")
  // [이슈해결] 신규 등록 시 세금계산서 번호 중복확인을 거쳤는지 관리해 중복 번호 발급을 막음
  const [invoiceNumberChecked, setInvoiceNumberChecked] = useState(false)
  // 번호 안내 메시지 상태 (현재 화면 렌더링에는 미연결 상태)
  const [invoiceNumberMessage, setInvoiceNumberMessage] = useState("")
  // URL 경로에 `id`가 있으면 기존 계산서 수정 모드, 없으면 신규 등록 모드로 동작
  const { id } = useParams();
  
  // [이슈해결] 세금계산서 번호 중복확인 — 빈 번호 입력을 막고, 이미 등록된 번호(`true`)면 등록 불가 상태로, 사용 가능하면 확인 완료 상태로 전환함
  async function checkInvoiceNumber() {
    if (invoiceNumber === "") {
      alert("세금계산서 번호를 먼저 입력해주세요.");
      return;
    }

    try {
      const response = await axios.get(
        "/api/invoices/check-invoiceNumber?invoiceNumber=" + invoiceNumber
      );

      if (response.data === true) {
        setInvoiceNumberChecked(false);
        alert("이미 사용 중인 번호입니다.");
      } else {
        setInvoiceNumberChecked(true);
        alert("사용 가능한 번호입니다.");
      }
    } catch (error) {
      console.log("중복확인 실패:", error);
      alert("중복확인에 실패했습니다.");
    }
  }

  // [이슈해결] 주소 찾기 함수 — 카카오(`window.kakao`)와 다음(`window.daum`) 우편번호 스크립트 중 로드된 쪽을 사용해 공급자 주소를 자동 채우고, 미로딩 시 안내 얼럿으로 막음
  function findAddress() {
    const Postcode = window.kakao?.Postcode || window.daum?.Postcode;

    if (!Postcode) {
      alert("주소 검색 스크립트가 아직 로드되지 않았습니다. 잠시 후 다시 시도해 주세요.");
      return;
    }

    new Postcode({
      oncomplete: function (data) {
        let selectedAddress =
          data.userSelectedType === "R" ? data.roadAddress : data.jibunAddress;

        setSupplierAddress(selectedAddress);
      },
    }).open();
  }

  // [이슈해결] 수정 모드 진입 시 기존 세금계산서 단건 정보를 불러와 입력 폼에 채워 넣음 (참고: `invoiceType` 및 공급자 세부 정보 채움 여부 점검 필요)
  async function getInvoice() {
    const token = localStorage.getItem("token");

    const response = await axios.get(
      "/api/invoices/" + id,
      {
        headers: {
          Authorization: "Bearer " + token,
        },
      }
    );

    setInvoiceNumber(response.data.invoiceNumber);
    setIssueDate(response.data.issueDate);
    setSupplierName(response.data.supplierName);
    setCustomerName(response.data.customerName);
    setSupplyAmount(response.data.supplyAmount);
    setTaxAmount(response.data.taxAmount);
    setTotalAmount(response.data.totalAmount);
    setMemo(response.data.memo);
  }

  // [이슈해결] 거래처 목록 조회 — API 응답이 배열 형태일 때와 페이징 객체(`content`) 형태일 때를 모두 처리해 드롭다운 목록 오류를 막음
  async function getCustomerList() {
    const token = localStorage.getItem("token");

    const response = await axios.get(
      "/api/customers",
      {
        headers: {
          Authorization: "Bearer " + token,
        },
      }
    );

    console.log("거래처 목록:", response.data);

    const list = Array.isArray(response.data)
      ? response.data
      : response.data.content || [];

    setCustomerList(list)
  }

  // [이슈해결] 화면 최초 진입 시 거래처 목록을 불러오고, 수정 대상 `id`가 있으면 기존 세금계산서 상세를 함께 불러옴
  useEffect(() => {
    getCustomerList();

    if (id) {
      getInvoice();
    }
  }, []);

  // [이슈해결] 공급가액과 계산서 유형에 따라 세액·총금액 자동 계산 — 일반과세(`GENERAL`)는 반올림한 10% 부가세를 더하고, 면세·영세율은 세액 `0`으로 처리하며 잘못된 숫자는 빈 값으로 초기화함
  function calculateAmounts(amount, type) {
    const num = Number(amount);
    setInvoiceType(type)
    setSupplyAmount(amount)

    if (!amount || isNaN(num)) {
      setTaxAmount("")
      setTotalAmount("")
      return
    }
    if (type === "GENERAL") {
      const tax = Math.round(num * 0.1)
      setTaxAmount(tax)
      setTotalAmount(num + tax)
    } else {
      setTaxAmount(0)
      setTotalAmount(num)
    }
  }

  // [이슈해결] 공급자 선택 핸들러 — 선택한 거래처명에 맞는 사업자번호·대표자명·전화번호·주소를 자동 입력하고, 선택 해제 시 관련 필드를 비움
  function handleSupplierChange(e) {
    const selectedSupplierName = e.target.value;

    setSupplierName(selectedSupplierName);

    const selectedCustomer = customerList.find(
      (customer) => customer.companyName === selectedSupplierName
    );

    if (selectedCustomer) {
      setSupplierBusinessNumber(selectedCustomer.businessNumber || "");
      setSupplierCeoName(selectedCustomer.ceoName || "");
      setSupplierPhone(selectedCustomer.phone || "");
      setSupplierAddress(selectedCustomer.address || "");
    } else {
      setSupplierBusinessNumber("");
      setSupplierCeoName("");
      setSupplierPhone("");
      setSupplierAddress("");
    }
  }

  // [이슈해결] 세금계산서 저장·수정 — 신규 등록(`!id`)은 중복확인 여부를 먼저 검사해 `POST`로 생성하고, 수정(`id`)은 `PUT`으로 반영한 뒤 목록 화면으로 이동하며 서버 오류 메시지를 사용자에게 안내함
  async function saveInvoice() {
    if (!id && !invoiceNumberChecked) {
      alert("중복확인을 해주세요.")
      return
    }
    const token = localStorage.getItem("token");

    try {
      if (id) {
        await axios.put(
          "/api/invoices/" + id,
          {
            invoiceNumber: invoiceNumber,
            issueDate: issueDate,
            supplierName: supplierName,
            customerName: customerName,
            supplyAmount: supplyAmount,
            taxAmount: taxAmount,
            totalAmount: totalAmount,
            memo: memo,
            invoiceType: invoiceType,
          },
          {
            headers: {
              Authorization: "Bearer " + token,
            },
          }
        );
      } else {
        await axios.post(
          "/api/invoices",
          {
            invoiceNumber: invoiceNumber,
            issueDate: issueDate,
            supplierName: supplierName,
            customerName: customerName,
            supplyAmount: supplyAmount,
            taxAmount: taxAmount,
            totalAmount: totalAmount,
            memo: memo,
            invoiceType: invoiceType,
          },
          {
            headers: {
              Authorization: "Bearer " + token,
            },
          }
        );
      }

      navigate("/invoice-list");
    } catch (error) {
      console.log("세금계산서 저장 실패:", error);

      if (error.response) {
        console.log("상태 코드:", error.response.status);
        console.log("서버 응답:", error.response.data);

        alert(
          error.response.data
            ? error.response.data
            : `저장 실패 (${error.response.status})`
        );
      } else {
        alert("서버에 연결할 수 없습니다.");
      }
    }
  }

  return (
    <div className="invoice-page">
      {/* 좌측 안내 일러스트 영역 */}
      <div className="invoice-left">
        <img
          src="/images/login_left_illustration.png"
          alt="invoice"
          className="invoice-image"
        />
      </div>

      <div className="invoice-right">
        <div className="invoice-card">
          <h1 className="invoice-title">SmartTax</h1>

          <p className="invoice-sub">세금계산서 등록</p>

          <div className="form-grid">
            {/* 계산서 과세 유형(일반과세·면세·영세율) 선택 영역 */}
            <div className="form-group full type-select">
              <span className="type-title"> 계산서 유형 </span>
              <div className="type-row">
                <label>
                  <input
                    type="radio"
                    name="invoiceType"
                    value="GENERAL"
                    checked={invoiceType === "GENERAL"}
                    onChange={(e) => calculateAmounts(supplyAmount, e.target.value)}
                  />
                  일반과세
                </label>

                <label>
                  <input
                    type="radio"
                    name="invoiceType"
                    value={"TAX_FREE"}
                    checked={invoiceType === "TAX_FREE"}
                    onChange={(e) => calculateAmounts(supplyAmount, e.target.value)}
                  />
                  면세
                </label>

                <label>
                  <input
                    type="radio"
                    name="invoiceType"
                    value="ZERO_RATE"
                    checked={invoiceType === "ZERO_RATE"}
                    onChange={(e) => calculateAmounts(supplyAmount, e.target.value)}
                  />
                  영세율
                </label>
              </div>
            </div>

            <div className="form-group">
              <label>세금계산서 번호</label>

              <div style={{ display: "flex", gap: "8px" }}>
                {/* [점검 포인트] 중복확인 통과 후 번호를 수정해도 `invoiceNumberChecked`가 초기화되지 않으므로 변경 시 false로 되돌리는 처리 검토 필요 */}
                <input
                  type="text"
                  placeholder="번호 입력"
                  value={invoiceNumber}
                  onChange={(e) => setInvoiceNumber(e.target.value)}
                  style={{ flex: 1 }} />
                <button
                  className="check-btn"
                  type="button"
                  onClick={checkInvoiceNumber}
                >
                  중복확인
                </button>
              </div>
            </div>

            <div className="form-group">
              <label>발행일</label>
              <input
                type="date"
                value={issueDate}
                onChange={(e) => setIssueDate(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>공급자</label>
              {/* 등록된 거래처 목록 중 공급자를 선택해 관련 정보를 자동 채움 */}
              <select
                value={supplierName}
                onChange={handleSupplierChange}
              >
                <option value="">거래처를 선택하세요</option>
                {customerList.map((customer) => (
                  <option
                    key={customer.id}
                    value={customer.companyName}
                  >
                    {customer.companyName}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>고객명</label>
              <input
                type="text"
                placeholder="고객명"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
              />
            </div>

            {/* 공급자 선택 시 자동 채워지는 읽기 전용 사업자·대표자·연락처·주소 영역 */}
            <div className="form-group">
              <label>사업자번호</label>
              <input
                type="text"
                value={supplierBusinessNumber}
                readOnly
              />
            </div>

            <div className="form-group">
              <label>대표자명</label>
              <input
                type="text"
                value={supplierCeoName}
                readOnly
              />
            </div>

            <div className="form-group">
              <label>전화번호</label>
              <input
                type="text"
                value={supplierPhone}
                readOnly
              />
            </div>

            <div className="form-group full">
              <label>주소</label>
              <div style={{ display: "flex", gap: "8px" }}>
                <input
                  type="text"
                  value={supplierAddress}
                  readOnly
                  style={{ flex: 1 }}
                />
                <button
                  type="button"
                  className="address-btn"
                  onClick={findAddress}
                >
                  주소찾기
                </button>
              </div>
            </div>

            {/* 공급가액 변경 시 현재 선택된 계산서 유형 기준으로 세액과 총금액을 즉시 재계산 */}
            <div className="form-group">
              <label>공급가액</label>
              <input
                type="number"
                placeholder="공급가액"
                value={supplyAmount}
                onChange={(e) => {
                  calculateAmounts(e.target.value, invoiceType);
                }}
              />
            </div>

            {/* 유형과 공급가액에 따라 자동 산출되는 세액·총금액 표시 칸 */}
            <div className="form-group">
              <label>세액</label>
              <input
                type="number"
                placeholder="세액"
                value={taxAmount}
                readOnly
              />
            </div>

            <div className="form-group full">
              <label>총금액</label>
              <input
                type="number"
                placeholder="총금액"
                value={totalAmount}
                readOnly
              />
            </div>

            <div className="form-group full">
              <label>메모</label>
              <textarea
                rows="4"
                placeholder="메모를 입력하세요."
                value={memo}
                onChange={(e) => setMemo(e.target.value)}
              />
            </div>
          </div>

          {/* 세금계산서 신규 등록 또는 수정 내용 저장 버튼 */}
          <button
            className="save-btn"
            onClick={saveInvoice}
          >
            💾 저장하기
          </button>
        </div>
      </div>
    </div>
  );
}

export default Invoice;
