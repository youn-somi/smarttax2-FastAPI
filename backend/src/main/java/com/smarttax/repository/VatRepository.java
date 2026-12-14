package com.smarttax.repository;

import com.smarttax.entity.Vat;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

// [이슈해결] 부가세 장부에서 연도·분기별 목록 조회, 세액 합계 계산, 원본 세금계산서 기준 연쇄 정리를 처리하는 연결 통로
public interface VatRepository extends JpaRepository<Vat, Long> {

    // [이슈해결] 연도나 분기 조건이 비어 있으면 해당 조건을 건너뛰고 페이지 단위로 조회해, 전체·연도별·분기별 화면 조회를 한 메서드로 처리함
    @Query("SELECT v FROM Vat v WHERE (:year IS NULL OR v.year = :year) AND (:quarter IS NULL OR v.quarter = :quarter)")
    Page<Vat> findByYearAndQuarterDynamic(
            @Param("year") Integer year,
            @Param("quarter") Integer quarter,
            Pageable pageable
    );
    // [이슈해결] 조회 조건과 동일한 연도·분기 기준으로 부가세 세액 합계를 계산해 요약 화면이나 신고 참고 수치를 빠르게 구함
    @Query("SELECT SUM(v.vatAmount) FROM Vat v WHERE (:year IS NULL OR v.year = :year) AND (:quarter IS NULL OR v.quarter = :quarter)")
    Long sumVatAmount(
            @Param("year") Integer year,
            @Param("quarter") Integer quarter
    );
    // [이슈해결] 연결된 세금계산서 번호 기준으로 부가세 내역을 함께 지워, 세금계산서 삭제·정리 후 찌꺼기 부가세 데이터가 남지 않게 함
    void deleteByInvoice_id(Long invoiceId);
}
