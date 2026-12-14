import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import "./InvoiceEdit.css"

// [이슈해결] 세금계산서 수정 화면 — 기존 세금계산서 정보를 불러와 입력 필드에 반영하고, 수정된 내용을 인증 토큰과 함께 서버에 저장함
function InvoiceEdit() {
  // 주소 경로에서 꺼낸 수정 대상 세금계산서 고유 번호
  const { id } = useParams();
  // 조회·수정 중인 세금계산서 객체 상태 (초기값은 `null`)
  const [invoice, setInvoice] = useState(null);
  // [이슈해결] 초기 데이터 로딩 중에는 "불러오는 중..."을 보여 줘 `invoice`가 `null`인 상태에서 속성에 접근해 화면이 깨지는 것을 막음
  const [loading, setLoading] = useState(true);

  // [이슈해결] 계산서 번호(`id`)가 바뀔 때마다 로그인 토큰을 담아 기존 세금계산서를 불러오고, 완료 시 로딩 상태를 해제함
  useEffect(() => {
    const token = localStorage.getItem("token");

    fetch(`/api/invoices/${id}`, {
      method: "GET",
      headers: {
        Authorization: "Bearer " + token
      }
    })
      .then((response) => {
        return response.json();
      })
      .then((data) => {
        setInvoice(data);
      })
      .finally(() => {
        // 성공·실패 여부와 무관하게 조회가 끝나면 로딩 화면을 닫음
        setLoading(false);
      });
  }, [id]);

  // [이슈해결] 수정 내용 저장 — JSON 본문과 인증 토큰을 실어 `PUT` 요청을 보내고, 최신 응답 데이터로 상태를 갱신한 뒤 완료 알림을 띄움
  const updateInvoice = () => {
    const token = localStorage.getItem("token");

    fetch(`/api/invoices/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + token
      },
      body: JSON.stringify(invoice)
    })
      .then((response) => {
        return response.json();
      })
      .then((data) => {
        setInvoice(data);
        alert("세금계산서가 수정되었습니다.");
      });
  };

  // 데이터 요청 진행 중 안내 화면
  if (loading) {
    return <div>불러오는 중...</div>;
  }

  // 대상 세금계산서 데이터가 없을 때 안내 화면
  if (!invoice) {
    return <div>세금계산서가 없습니다.</div>;
  }

  return (
    <div>
      <h1>세금계산서 수정</h1>

      {/* [이슈해결] 스프레드(`...invoice`)로 기존 필드를 유지하면서 바뀐 세금계산서 번호만 덮어씀 */}
      <input
        value={invoice.invoiceNumber}
        onChange={(e) => {
          setInvoice({
            ...invoice,
            invoiceNumber: e.target.value
          });
        }}
      />

      {/* 발행일 수정 입력칸 */}
      <input
        value={invoice.issueDate}
        onChange={(e) => {
          setInvoice({
            ...invoice,
            issueDate: e.target.value
          });
        }}
      />

      {/* 공급자명 수정 입력칸 */}
      <input
        value={invoice.supplierName}
        onChange={(e) => {
          setInvoice({
            ...invoice,
            supplierName: e.target.value
          });
        }}
      />

      {/* 공급받는자(고객명) 수정 입력칸 */}
      <input
        value={invoice.customerName}
        onChange={(e) => {
          setInvoice({
            ...invoice,
            customerName: e.target.value
          });
        }}
      />

      {/* 총금액 수정 입력칸 */}
      <input
        value={invoice.totalAmount}
        onChange={(e) => {
          setInvoice({
            ...invoice,
            totalAmount: e.target.value
          });
        }}
      />

      {/* 세액 수정 입력칸 */}
      <input
        value={invoice.taxAmount}
        onChange={(e) => {
          setInvoice({
            ...invoice,
            taxAmount: e.target.value
          });
        }}
      />

      {/* 공급가액 수정 입력칸 */}
      <input
        value={invoice.supplyAmount}
        onChange={(e) => {
          setInvoice({
            ...invoice,
            supplyAmount: e.target.value
          });
        }}
      />

      {/* 계산서 상태 수정 입력칸 */}
      <input
        value={invoice.status}
        onChange={(e) => {
          setInvoice({
            ...invoice,
            status: e.target.value
          });
        }}
      />

      {/* 메모 수정 입력칸 */}
      <input
        value={invoice.memo}
        onChange={(e) => {
          setInvoice({
            ...invoice,
            memo: e.target.value
          });
        }}
      />

      {/* 수정 사항을 서버에 반영하는 저장 버튼 */}
      <button onClick={updateInvoice}>
        수정하기
      </button>
    </div>
  );
}

export default InvoiceEdit;
