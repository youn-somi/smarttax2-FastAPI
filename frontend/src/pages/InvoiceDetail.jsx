import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "./InvoiceDetail.css";

// [이슈해결] 세금계산서 상세 조회 화면 — 선택한 계산서 번호(`id`)로 기본 내역과 연결된 품목 목록을 불러와 금액 천 단위 콤마 포맷으로 보여 줌
function InvoiceDetail() {
  // 주소 경로(`/invoice/:id` 등)에서 꺼낸 세금계산서 고유 번호
  const { id } = useParams();
  // 수정 화면이나 이전 화면으로 이동하기 위한 화면 전환 도구
  const navigate = useNavigate();

  // 서버에서 받아 온 세금계산서 상세 데이터 (불러오기 전에는 `null`)
  const [invoice, setInvoice] = useState(null);
  // [이슈해결] API 응답을 기다리는 동안 "불러오는 중..." 상태를 띄워 초기 `null` 상태에 의한 빈 화면/오류 노출을 막음
  const [loading, setLoading] = useState(true);

  // [이슈해결] 계산서 번호(`id`)가 바뀔 때마다 로그인 토큰을 담아 상세 조회를 요청하고, HTTP 오류 확인·알림·로딩 종료(`finally`)까지 한 흐름으로 처리함
  useEffect(() => {
    const token = localStorage.getItem("token");

    fetch(`/api/invoices/${id}`, {
      method: "GET",
      headers: {
        Authorization: "Bearer " + token,
        "Content-Type": "application/json",
      },
    })
      .then((response) => {
        // [이슈해결] `fetch`는 404/500 같은 실패 상태 코드도 `catch`로 바로 넘기지 않으므로 `!response.ok`를 직접 검사해 오류 처리로 넘김
        if (!response.ok) {
          throw new Error("세금계산서를 불러오지 못했습니다.");
        }
        return response.json();
      })
      .then((data) => {
        console.log("상세 조회 데이터:", data);
        setInvoice(data);
      })
      .catch((error) => {
        console.error(error);
        alert("세금계산서를 불러오지 못했습니다.");
      })
      .finally(() => {
        // 성공·실패 여부와 관계없이 조회가 끝나면 로딩 화면을 해제함
        setLoading(false);
      });
  }, [id]);

  // 데이터 요청 진행 중 표시
  if (loading) {
    return <div className="invoice-detail-page">불러오는 중...</div>;
  }

  // 조회 실패 또는 존재하지 않는 계산서일 때 안내 표시
  if (!invoice) {
    return <div className="invoice-detail-page">세금계산서가 없습니다.</div>;
  }

  return (
    <div className="invoice-detail-page">
      <div className="invoice-detail-container">
        
        {/* 상단 헤더 */}
        <div className="invoice-detail-header">
          <p className="invoice-detail-small-title">SMART TAX</p>
          <h1>세금계산서 상세</h1>
        </div>

        {/* 상세 정보 카드 */}
        <div className="invoice-detail-card">
          <div className="invoice-info-grid">
            <div className="invoice-info-item">
              <span>세금계산서 번호</span>
              <strong>{invoice.invoiceNumber}</strong>
            </div>
            <div className="invoice-info-item">
              <span>발행일</span>
              <strong>{invoice.issueDate}</strong>
            </div>
            <div className="invoice-info-item">
              <span>공급자</span>
              <strong>{invoice.supplierName}</strong>
            </div>
            <div className="invoice-info-item">
              <span>공급받는자</span>
              <strong>{invoice.customerName}</strong>
            </div>
            {/* [이슈해결] 금액이 비어 있거나 문자열로 와도 `Number(... || 0)`로 감싸 `NaN`을 막고 천 단위 쉼표(`toLocaleString`)로 읽기 쉽게 표시 */}
            <div className="invoice-info-item">
              <span>공급가액</span>
              <strong>{Number(invoice.supplyAmount || 0).toLocaleString()} 원</strong>
            </div>
            <div className="invoice-info-item">
              <span>세액</span>
              <strong>{Number(invoice.taxAmount || 0).toLocaleString()} 원</strong>
            </div>
            <div className="invoice-info-item">
              <span>총금액</span>
              <strong>{Number(invoice.totalAmount || 0).toLocaleString()} 원</strong>
            </div>
            <div className="invoice-info-item">
              <span>상태</span>
              <strong>{invoice.status}</strong>
            </div>
            <div className="invoice-info-item invoice-memo-box">
              <span>메모</span>
              {/* 메모가 없을 때 빈칸 대신 "없음"을 보여 줘 정보 누락과 구분 */}
              <strong>{invoice.memo || "없음"}</strong>
            </div>
          </div>

          {/* 세금계산서에 포함된 개별 품목 내역 영역 */}
          <div className="invoice-products-section">
            <h2>품목 목록</h2>
            {/* [이슈해결] 품목 배열(`invoice.products`)이 없거나 비어 있을 때 `.map` 호출로 화면이 깨지지 않게 길이 확인 후 빈 안내 문구를 출력 */}
            {invoice.products && invoice.products.length > 0 ? (
              invoice.products.map((product) => (
                <div className="product-item-card" key={product.id}>
                  <div className="product-field">
                    <span>상품명</span>
                    <strong>{product.productName}</strong>
                  </div>
                  <div className="product-field">
                    <span>수량</span>
                    <strong>{product.quantity}</strong>
                  </div>
                  <div className="product-field">
                    <span>단가</span>
                    <strong>{Number(product.unitPrice || 0).toLocaleString()} 원</strong>
                  </div>
                  <div className="product-field">
                    <span>공급가액</span>
                    <strong>{Number(product.supplyAmount || 0).toLocaleString()} 원</strong>
                  </div>
                  <div className="product-field">
                    <span>세액</span>
                    <strong>{Number(product.taxAmount || 0).toLocaleString()} 원</strong>
                  </div>
                </div>
              ))
            ) : (
              <p style={{ color: "#b7a38f", fontSize: "13px" }}>등록된 품목이 없습니다.</p>
            )}
          </div>
        </div>

        {/* 하단 버튼 */}
        <div className="invoice-detail-actions">
          {/* [점검 포인트] 수정 화면 라우트가 `/invoice/:id`인지 `/invoice/:id/edit`인지 `App.jsx` 라우트 설정과 맞는지 확인 필요 */}
          <button 
            className="invoice-detail-edit-btn" 
            onClick={() => navigate(`/invoice/${id}/edit`)}
          >
            수정
          </button>
          {/* 직전 화면(목록 등)으로 한 단계 뒤로 이동 */}
          <button 
            className="invoice-detail-back-btn" 
            onClick={() => navigate(-1)}
          >
            목록으로
          </button>
        </div>

      </div>
    </div>
  );
}

export default InvoiceDetail;
