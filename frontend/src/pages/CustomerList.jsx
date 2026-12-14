import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import "./CustomerList.css";

// [이슈해결] 거래처(고객) 목록 조회, 상호명 검색, 페이지 이동 및 삭제를 처리하는 화면 컴포넌트
function CustomerList() {
  // 화면에 표시할 거래처 목록 데이터
  const [customerList, setCustomerList] = useState([]);
  // 현재 페이지 번호 (0부터 시작)
  const [page, setPage] = useState(0);
  // 전체 페이지 수
  const [totalPages, setTotalPages] = useState(0);
  // 전체 등록 거래처 건수
  const [totalElements, setTotalElements] = useState(0);
  // 검색창에 입력한 고객(상호)명
  const [searchName, setSearchName] = useState("")
  // 현재 검색 결과 보기 상태인지 여부 (검색 중에는 페이지네이션을 숨김)
  const [isSearching, setIsSearching] = useState(false)


  // [이슈해결] 고객 목록 조회 — 저장된 JWT 토큰과 페이지 번호·크기(10건)를 담아 목록을 불러오고, 응답이 비어도 기본값으로 채워 화면 오류를 막음
  async function getCustomerList() {
    try {
      const token = localStorage.getItem("token");

      const response = await axios.get(
        "/api/customers",
        {
          params: {
            page: page,
            size: 10,
          },

          headers: {
            Authorization: "Bearer " + token,
          },
        }
      );

      setCustomerList(response.data.content || []);
      setTotalPages(response.data.totalPages || 0);
      setTotalElements(response.data.totalElements || 0);

    } catch (error) {
      console.log("고객 목록 조회 실패:", error);
      setCustomerList([]);
    }
  }
  // [이슈해결] 고객명 검색 — 빈 검색어를 먼저 막고, 검색 결과 목록을 반영한 뒤 검색 모드(`isSearching = true`)로 전환해 페이지 번호를 0으로 맞춤
  async function searchCustomer() {
    if (searchName === "") {
      alert("검색할 고객명을 입력해주세요.")
      return
    }
    try {
      const token = localStorage.getItem("token")

      const response = await axios.get(
        "/api/customers/search?companyName=" + searchName,
        {
          headers: {
            Authorization: "Bearer " + token,
          },
        }
      );

      setCustomerList(response.data)
      setIsSearching(true)
      setPage(0)
    } catch (error) {
      console.log("고객 검색 실패:", error)
      alert("검색에 실패했습니다.")
    }
  }

  // [이슈해결] 검색 초기화 — 검색어와 검색 상태를 비우고 첫 페이지로 돌아가 전체 목록을 다시 불러옴 (참고: `page`가 이미 0이었을 경우 `useEffect`가 재실행되지 않을 수 있으므로 호출 흐름 점검 권장)
  async function clearSearch() {
    setSearchName("")
    setIsSearching(false)
    setPage(0)
    getCustomerList()
  }



  // [이슈해결] 고객 삭제 — 사용자 확인창(`confirm`)으로 실수 삭제를 막고, 인증 토큰을 실어 삭제 요청 뒤 최신 목록을 다시 불러옴
  async function deleteCustomer(id) {
    try {
      if (!window.confirm("정말 삭제하시겠습니까?")) return
      const token = localStorage.getItem("token");

      await axios.delete(
        "/api/customers/" + id,
        {
          headers: {
            Authorization: "Bearer " + token,
          },
        }
      );

      getCustomerList();

    } catch (error) {
      console.log("고객 삭제 실패:", error);
    }
  }

  // [이슈해결] 화면이 처음 열리거나 페이지 번호(`page`)가 바뀔 때마다 고객 목록을 자동으로 새로 불러옴
  useEffect(() => {
    getCustomerList();
  }, [page]);

  return (
    <div className="customer-list-page">

      <div className="customer-list-container">

        <div className="customer-list-header">

          <div>

            <p className="customer-list-small-title">
              SMART TAX
            </p>

            <h1>고객 목록</h1>

            <p className="customer-list-count">
              전체 {totalElements}건
            </p>

          </div>

          {/* 신규 거래처 등록 화면으로 이동 */}
          <Link
            to="/customers/new"
            className="customer-add-button"
          >
            + 거래처 등록
          </Link>

        </div>

        {/* 고객명 검색 영역 */}
        <div className="customer-search-bar">
          <input
            type="text"
            placeholder="고객명을 입력하세요"
            value={searchName}
            onChange={(e) => setSearchName(e.target.value)}
          />
          <button onClick={searchCustomer}>검색</button>
          {/* 검색 중일 때만 전체 목록 복귀 버튼 노출 */}
          {isSearching && (
            <button onClick={clearSearch}>전체목록</button>
          )}
        </div>

        <div className="customer-list-card">

          {/* 조회·검색 결과가 없을 때 빈 상태 안내 */}
          {customerList.length === 0 ? (

            <div className="customer-empty">
              등록된 고객이 없습니다.
            </div>

          ) : (

            customerList.map((customer, index) => (

              <div
                className="customer-item"
                key={customer.id}
              >
                {/* 현재 페이지 기준 순번(1부터 시작) 표시 */}
                <div className="customer-sequence">
                  <span>NO</span>
                  <strong>
                    {page * 10 + index + 1}
                  </strong>
                </div>

                <div className="customer-number">

                  <span>고객번호</span>

                  <strong>
                    {customer.id}
                  </strong>

                </div>

                <div className="customer-info">

                  <div>
                    <span>고객명</span>
                    <strong>
                      {customer.companyName}
                    </strong>
                  </div>

                  <div>
                    <span>사업자번호</span>
                    <strong>
                      {customer.businessNumber}
                    </strong>
                  </div>

                  <div>
                    <span>대표자명</span>
                    <strong>
                      {customer.ceoName}
                    </strong>
                  </div>

                  <div>
                    <span>전화번호</span>
                    <strong>
                      {customer.phone}
                    </strong>
                  </div>

                  <div>
                    <span>주소</span>
                    <strong>
                      {customer.address}
                    </strong>
                  </div>

                </div>

                <div className="customer-actions">

                  <Link
                    to={`/customers/${customer.id}/edit`}
                    className="customer-edit-button"
                  >
                    수정하기
                  </Link>

                  <button
                    className="customer-delete-button"
                    onClick={() => deleteCustomer(customer.id)}
                  >
                    삭제
                  </button>

                </div>

              </div>

            ))

          )}

        </div>

        {/* [이슈해결] 검색 결과는 페이지네이션 응답 구조가 아니므로 검색 중(`isSearching`)에는 페이지 이동 버튼을 숨겨 오동작을 막음 */}
        {!isSearching && (

          <div className="customer-pagination">
            {/* 이전 페이지 버튼 */}
            <button
              onClick={() => setPage(page - 1)}
              disabled={page === 0}
            >
              이전
            </button>

            {/* 전체 페이지 수만큼 페이지 번호 버튼 생성 */}
            {Array.from({ length: totalPages }).map((_, index) => (
              <button
                key={index}
                onClick={() => setPage(index)}
                className={`customer-page-btn ${page === index ? "active" : ""}`}
              >
                {index + 1}
              </button>
            ))}

            {/* 다음 페이지 버튼 */}
            <button
              onClick={() => setPage(page + 1)}
              disabled={page >= totalPages - 1}
            >
              다음
            </button>

          </div>
        )}
      </div>

    </div>
  );

}

export default CustomerList;
