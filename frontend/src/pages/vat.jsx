import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./Vat.css";

// [이슈해결] 부가세 조회 화면 — 연도·분기별 부가세 목록 페이징 조회, 조건별 부가세 합계 조회, 다양한 날짜 형식(배열·ISO 문자열)의 분 단위 포맷팅을 처리함
function Vat() {

  // 홈 화면(`/main`)으로 돌아가기 위한 화면 전환 도구
  const navigate = useNavigate();

  // 현재 페이지의 부가세 내역 목록 및 페이지네이션 상태
  const [vatList, setVatList] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  // 조회 조건(연도·분기)과 선택 조건의 부가세 합계 금액
  const [year, setYear] = useState("2026");
  const [quarter, setQuarter] = useState("");
  const [vatSum, setVatSum] = useState(0);

  // [이슈해결] 등록일시 포맷터 — 백엔드 날짜 응답이 `[년, 월, 일, 시, 분]` 배열이든 `"YYYY-MM-DDTHH:mm:ss"` 문자열이든 분(`YYYY-MM-DD HH:mm`)까지만 깔끔하게 보여 주고 빈 값은 `"-"`로 처리함
  const formatDateTime = (dateString) => {

    if (!dateString) return "-"

    if (Array.isArray(dateString)) {
      const [y, m, d, h, min] = dateString

      return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")} ${String(h || 0).padStart(2, "0")}:${String(min || 0).padStart(2, "0")}`;
    }
    return String(dateString)
      .replace("T", " ")
      .substring(0, 16)
  }

  // [이슈해결] 부가세 목록 조회 — 선택한 연도·분기와 페이지 번호(한 페이지 10건)를 쿼리 파라미터로 넘기고, 빈 값(`""`)은 `null`로 전달해 전체 조건 조회와 구분함
  const fetchVatList = async (currentPage = 0) => {
    try {
      const token = localStorage.getItem("token");

      const response = await axios.get(
        "/api/vats",
        {
          headers: {
            Authorization: `Bearer ${token}`
          },
          params: {
            year: year || null,
            quarter: quarter || null,
            page: currentPage,
            size: 10
          }
        }
      );

      setVatList(response.data.content || []);
      setTotalPages(response.data.totalPages || 0);
      setPage(currentPage);

    } catch (error) {
      console.error(
        "부가세 목록을 불러오는 중 에러가 발생했습니다:",
        error
      );
    }
  };

  // [이슈해결] 부가세 합계 조회 — 목록 페이징과 별도로 현재 연도·분기 조건에 맞는 부가세 총합을 서버에서 집계해 가져옴
  const fetchVatSum = async (selectedYear = year, selectedQuarter = quarter) => {
    try {
      const token = localStorage.getItem("token")

      const response = await axios.get(
        "/api/vats/sum",
        {
          headers: {
            Authorization: `Bearer ${token}`
          },
          params: {
            year: selectedYear || null,
            quarter: selectedQuarter || null
          }
        }
      )
      setVatSum(response.data || 0)
    }
    catch (error) {
      console.error("부가세 합계 조회 실패 : ", error)
    }
  }

  // 화면 최초 진입 시 첫 페이지 부가세 목록과 기본 조건 합계를 함께 조회함
  useEffect(() => {
    fetchVatList(0);
    fetchVatSum()
  }, []);

  return (
    <div className="vat-page">

      <h2>부가세 조회</h2>

      {/* 연도·분기 조회 조건 및 부가세 합계 표시 영역 */}
      <div className="vat-filter-box">

        {/* 연도 선택 */}
        <select
          value={year}
          onChange={(e) => setYear(e.target.value)}
        >
          <option value="2026">2026년</option>
          <option value="2025">2025년</option>
          <option value="2024">2024년</option>
          <option value="2023">2023년</option>
          <option value="2022">2022년</option>
          <option value="2021">2021년</option>
          <option value="2020">2020년</option>
        </select>

        {/* 분기 선택 */}
        <select
          value={quarter}
          onChange={(e) => setQuarter(e.target.value)}
        >
          <option value="">전체 분기</option>
          <option value="1">1분기</option>
          <option value="2">2분기</option>
          <option value="3">3분기</option>
          <option value="4">4분기</option>
        </select>

        {/* [이슈해결] 조회 버튼 클릭 시 목록은 0페이지부터 다시 불러오고 합계도 같은 조건으로 함께 갱신해 화면 수치 불일치를 막음 */}
        <button onClick={() => { fetchVatList(0); fetchVatSum(); }}>
          조회
        </button>

        {/* 선택 조건 기준 부가세 합계 금액 */}
        <span className="vat-sum-label">
          합계: {vatSum.toLocaleString()}원
        </span>
      </div>

      {/* 부가세 내역 테이블 */}
      <table className="vat-table">

        <thead>
          <tr>
            <th className="no-column">NO</th>
            <th>연도</th>
            <th>분기</th>
            <th>공급가액</th>
            <th>세액 (부가세)</th>
            <th>등록일시</th>
          </tr>
        </thead>

        <tbody>

          {vatList.length > 0 ? (

            vatList.map((item, index) => (

              <tr key={item.id}>
                {/* 현재 페이지 기준 전체 순번(1부터 시작) */}
                <td className="no-column">
                  {page * 10 + index + 1}
                </td>

                <td>
                  {item.year}년
                </td>

                <td>
                  {item.quarter}분기
                </td>

                <td>
                  {item.amount?.toLocaleString()}원
                </td>

                <td>
                  {item.vatAmount?.toLocaleString()}원
                </td>

                <td>
                  {formatDateTime(item.createdAt)}
                </td>

              </tr>

            ))

          ) : (

            <tr>
              <td colSpan="6" className="no-data">
                조회된 부가세 내역이 없습니다.
              </td>
            </tr>

          )}

        </tbody>

      </table>

      {/* 페이징 버튼 영역 */}
      <div className="pagination">

        {/* 이전 페이지 버튼 */}
        <button
          disabled={page === 0}
          onClick={() => fetchVatList(page - 1)}
        >
          이전
        </button>

        {/* 전체 페이지 수만큼 페이지 번호 버튼 생성 */}
        {Array.from({ length: totalPages }, (_, index) => (
          <button
            key={index}
            onClick={() => fetchVatList(index)}
            className={page === index ? "active" : ""}
          >
            {index + 1}
          </button>
        ))}

        {/* 다음 페이지 버튼 */}
        <button
          disabled={page >= totalPages - 1}
          onClick={() => fetchVatList(page + 1)}
        >
          다음
        </button>

      </div>

      {/* 메인 화면으로 복귀 */}
      <button
        className="back-btn"
        onClick={() => navigate("/main")}
      >
        홈으로
      </button>

    </div>
  );
}

export default Vat;
