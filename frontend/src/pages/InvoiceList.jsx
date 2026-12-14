import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import "./InvoiceList.css";

// [이슈해결] 세금계산서 목록·통합 조회 화면 — 페이지 단위 목록 조회와 전체 기준 연도·분기·공급자·구매자 조건 필터링 및 누적 금액 계산, 삭제 처리를 함께 수행함
function InvoiceList() {
  // 현재 페이지에 보여 줄 세금계산서 목록
  const [invoiceList, setInvoiceList] = useState([]);
  // 조건 검색 및 누적 금액 계산을 위해 보관하는 전체 세금계산서 목록
  const [allInvoiceList, setAllInvoiceList] = useState([]);
  // 현재 페이지 번호 (0부터 시작)
  const [page, setPage] = useState(0);
  // 전체 페이지 수
  const [totalPages, setTotalPages] = useState(0);
  // 서버 기준 전체 건수 상태 (현재 화면 카운트에는 `displayList.length` 사용 중)
  const [totalElements, setTotalElements] = useState(0);
  // 통합 조회 필터 입력값들 (공급자명, 구매자명)
  const [supplierName, setSupplierName] = useState("");
  const [customerName, setCustomerName] = useState("");
  // 조건 조회 결과 목록
  const [searchList, setSearchList] = useState([]);
  // 현재 조건 검색 모드인지 여부
  const [isSearching, setIsSearching] = useState(false);

  // 조회 연도(기본값: 올해), 분기(`all` 또는 `1`~`4`), 선택 조건의 누적 금액
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [quarter, setQuarter] = useState("all");
  const [quarterAmount, setQuarterAmount] = useState(0);

  // [이슈해결] 세금계산서 전체 목록 조회 — 최신 발행일순 정렬 후 올해 기준 누적 금액을 합산해 초기 화면 누적액 표시를 맞춤
  async function getInvoiceList() {
    try {
      const token = localStorage.getItem("token");

      const response = await axios.get("/api/invoices", {
        headers: {
          Authorization: "Bearer " + token,
        },
      });

      // 배열이 아닌 예상치 못한 응답이 와도 화면 오류가 나지 않도록 빈 배열로 처리
      const list = Array.isArray(response.data) ? response.data : [];
      // 원본 배열을 직접 건드리지 않고(`slice()`) 발행일 내림차순(최신순)으로 정렬
      const sortedList = list
        .slice()
        .sort(
          (a, b) => new Date(b.issueDate || 0) - new Date(a.issueDate || 0),
        );

      setAllInvoiceList(sortedList);

      // 현재 선택된 연도(`year`)에 해당하는 계산서만 골라 총금액 누적 합계 산출
      const currentYearList = sortedList.filter((invoice) => {
        if (!invoice.issueDate) {
          return false;
        }

        return new Date(invoice.issueDate).getFullYear() === Number(year);
      });

      const amount = currentYearList.reduce(
        (sum, invoice) => sum + Number(invoice.totalAmount || 0),
        0,
      );

      setQuarterAmount(amount);
    } catch (error) {
      console.log("세금계산서 목록 조회 실패:", error);
      setInvoiceList([]);
      setQuarterAmount(0);
    }
  }

  // [이슈해결] 세금계산서 페이징 조회 — 지정한 페이지 번호(`currentPage`, 한 페이지 10건)와 인증 토큰으로 목록을 불러와 페이지네이션 상태를 갱신함
  async function getInvoicePage(currentPage = 0) {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(
        "/api/invoices/page",
        {
          params: { page: currentPage, size: 10 },
          headers: {
            Authorization: "Bearer " + token,
          },
        },
      );
      setInvoiceList(response.data.content);
      setPage(response.data.number);
      setTotalPages(response.data.totalPages);
      setTotalElements(response.data.totalElements);
    } catch (error) {
      console.log("세금계산서 페이징 조회 실패:", error);
    }
  }

  // 페이지 버튼 클릭 시 해당 페이지 목록을 다시 불러옴
  function changePage(newPage) {
    getInvoicePage(newPage);
  }

  // [이슈해결] 통합 조건 조회 — 연도·분기(1~4분기/전체)·공급자명·구매자명 조건을 한 번에 적용해 전체 목록(`allInvoiceList`)에서 필터링하고, 조건에 맞는 누적액도 함께 계산해 보여 줌
  function searchQuarter() {
    const filteredList = allInvoiceList.filter((invoice) => {
      if (!invoice.issueDate) {
        return false;
      }

      const invoiceDate = new Date(invoice.issueDate);
      const invoiceYear = invoiceDate.getFullYear();
      const invoiceMonth = invoiceDate.getMonth() + 1;

      // 연도 조건
      if (invoiceYear !== Number(year)) {
        return false;
      }

      // 분기 조건 (1~3월: 1분기, 4~6월: 2분기, 7~9월: 3분기, 10~12월: 4분기)
      if (quarter === "1" && (invoiceMonth < 1 || invoiceMonth > 3)) {
        return false;
      }

      if (quarter === "2" && (invoiceMonth < 4 || invoiceMonth > 6)) {
        return false;
      }

      if (quarter === "3" && (invoiceMonth < 7 || invoiceMonth > 9)) {
        return false;
      }

      if (quarter === "4" && (invoiceMonth < 10 || invoiceMonth > 12)) {
        return false;
      }

      // 공급자명 부분 일치 조건 (앞뒤 공백 제거 후 비교)
      if (
        supplierName.trim() !== "" &&
        !invoice.supplierName?.includes(supplierName.trim())
      ) {
        return false;
      }

      // 구매자명 부분 일치 조건 (앞뒤 공백 제거 후 비교)
      if (
        customerName.trim() !== "" &&
        !invoice.customerName?.includes(customerName.trim())
      ) {
        return false;
      }

      return true;
    });

    const amount = filteredList.reduce(
      (sum, invoice) => sum + Number(invoice.totalAmount || 0),
      0,
    );

    setSearchList(filteredList);
    setQuarterAmount(amount);
    setIsSearching(true);
  }

  // [이슈해결] 전체 목록 복귀 — 검색어·연도·분기를 초기화하고 검색 모드를 끈 뒤, 올해 기준 누적액을 다시 계산해 보여 줌
  function showAllInvoice() {
    setSupplierName("");
    setCustomerName("");
    setYear(String(new Date().getFullYear()));
    setQuarter("all");
    setSearchList([]);
    setIsSearching(false);

    const currentYear = new Date().getFullYear();

    const currentYearList = allInvoiceList.filter((invoice) => {
      if (!invoice.issueDate) {
        return false;
      }

      return new Date(invoice.issueDate).getFullYear() === currentYear;
    });

    const amount = currentYearList.reduce(
      (sum, invoice) => sum + Number(invoice.totalAmount || 0),
      0,
    );

    setQuarterAmount(amount);
  }

  // [이슈해결] 세금계산서 삭제 — 확인창(`confirm`)으로 실수 삭제를 막고 삭제 완료 후 전체 목록(누적액 포함)과 현재 페이지 목록을 모두 갱신함
  async function deleteInvoice(id) {
    try {
      if (!window.confirm("정말 삭제하시겠습니까?")) return
      const token = localStorage.getItem("token");

      await axios.delete("/api/invoices/" + id, {
        headers: {
          Authorization: "Bearer " + token,
        },
      });

      getInvoiceList();
      getInvoicePage(page);
    } catch (error) {
      console.log("세금계산서 삭제 실패:", error);
    }
  }

  // 화면 최초 진입 시 전체 목록(필터·누적액용)과 첫 페이지 목록(페이지네이션용)을 함께 불러옴
  useEffect(() => {
    getInvoiceList();
    getInvoicePage();
  }, []);

  // [이슈해결] 검색 중이면 `searchList`를, 아니면 현재 페이지의 `invoiceList`를 선택한 뒤 발행일 최신순으로 정렬해 화면에 출력
  const displayList = (isSearching ? searchList : invoiceList)
    .slice()
    .sort((a, b) => new Date(b.issueDate || 0) - new Date(a.issueDate || 0));

  return (
    <div className="invoice-list-page">
      <div className="invoice-list-container">
        {/* 상단 제목 및 건수 요약 */}
        <div className="invoice-list-header">
          <div>
            <p className="invoice-list-small-title">SMART TAX</p>

            <h1>세금계산서 목록</h1>

            <p className="invoice-list-count">전체 {displayList.length}건</p>
          </div>

          {/* 신규 세금계산서 작성 화면으로 이동 */}
          <Link to="/invoice" className="invoice-add-button">
            + 새 세금계산서
          </Link>
        </div>

        {/* 연도·분기·공급자·구매자 통합 조회 및 누적 금액 표시 영역 */}
        <div className="invoice-list-search-card">
          <input
            type="text"
            value={supplierName}
            onChange={(e) => setSupplierName(e.target.value)}
            placeholder="공급자명을 입력하세요."
          />

          <input
            type="text"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="구매자명을 입력하세요."
          />

          {/* 최근 5개 연도 선택 드롭다운 */}
          <select value={year} onChange={(e) => setYear(e.target.value)}>
            {Array.from(
              { length: 5 },
              (_, index) => new Date().getFullYear() - index,
            ).map((yearOption) => (
              <option key={yearOption} value={yearOption}>
                {yearOption}년
              </option>
            ))}
          </select>

          {/* 분기 선택 드롭다운 */}
          <select value={quarter} onChange={(e) => setQuarter(e.target.value)}>
            <option value="all">전체</option>

            <option value="1">1분기</option>

            <option value="2">2분기</option>

            <option value="3">3분기</option>

            <option value="4">4분기</option>
          </select>

          <button className="invoice-search-button" onClick={searchQuarter}>
            조회
          </button>

          <button className="invoice-all-button" onClick={showAllInvoice}>
            전체 목록
          </button>

          {/* 선택 조건에 따른 누적 금액 합계 표시 */}
          <div className="invoice-total-amount">
            <span>
              {year}년 {quarter === "all" ? "전체" : `${quarter}분기`} 누적액 :
            </span>

            <strong>{Number(quarterAmount).toLocaleString()}원</strong>
          </div>
        </div>

        {/* 세금계산서 카드 목록 */}
        {displayList.map((invoice, index) => (
          <div className="invoice-item" key={invoice.id}>
            {/* [점검 포인트] 검색 중(`isSearching`)에도 `page * 10`이 더해져 순번이 실제 검색 결과 순서와 다를 수 있으니 검색 시 `index + 1` 처리 여부 확인 필요 */}
            <span className="invoice-no">{page * 10 + index + 1}</span>

            <div className="invoice-number-box">
              <span>세금계산서 번호</span>

              {/* 계산서 번호 클릭 시 상세 조회 화면으로 이동 */}
              <Link to={`/invoice/${invoice.id}`}>{invoice.invoiceNumber}</Link>

              <span>{invoice.issueDate}</span>
            </div>

            <div className="invoice-info">
              <div>
                <span>공급자</span>
                <strong>{invoice.supplierName}</strong>
              </div>

              <div>
                <span>고객명</span>
                <strong>{invoice.customerName}</strong>
              </div>

              <div>
                <span>공급가액</span>
                <strong>{invoice.supplyAmount}</strong>
              </div>

              <div>
                <span>세액</span>
                <strong>{invoice.taxAmount}</strong>
              </div>

              <div>
                <span>총금액</span>
                <strong>{invoice.totalAmount}</strong>
              </div>
            </div>

            <div className="invoice-actions">
              <Link
                to={`/invoice/${invoice.id}/edit`}
                className="invoice-edit-button"
              >
                수정
              </Link>

              <button
                className="invoice-delete-button"
                onClick={() => deleteInvoice(invoice.id)}
              >
                삭제
              </button>
            </div>
          </div>
        ))}
        {/* [점검 포인트] 검색 중(`isSearching`)에도 페이지네이션 버튼이 그대로 보여 페이지 클릭 시 검색 상태와 섞일 수 있으니 숨김 처리 여부 확인 필요 */}
        <div className="invoice-pagination">
          {/* 이전 페이지 버튼 */}
          <button
            className="invoice-page-btn"
            disabled={page === 0}
            onClick={() => changePage(page - 1)}
          >
            이전
          </button>

          {Array.from({ length: totalPages }, (_, index) => (
            <button
              className={`invoice-page-btn ${page === index ? "active" : ""}`}
              onClick={() => changePage(index)}
              key={index}
            >
              {index + 1}
            </button>
          ))}
          {/* 다음 페이지 버튼 */}
          <button
            className="invoice-page-btn"
            disabled={page >= totalPages - 1}
            onClick={() => changePage(page + 1)}
          >
            다음
          </button>
        </div>
      </div>
    </div>
  );
}

export default InvoiceList;
