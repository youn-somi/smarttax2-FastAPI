package com.smarttax.repository;
import com.smarttax.entity.Invoice;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import java.time.LocalDate;
import java.util.List;

// [이슈해결] 세금계산서 장부에서 페이지 단위 조회, 조건별 검색, 번호 중복 확인을 처리할 수 있게 기본 저장소 기능을 물려받는 연결 통로
public interface InvoiceRepository
        extends JpaRepository<Invoice, Long> {

    // [이슈해결] 세금계산서 전체 목록을 한 번에 다 불러오지 않고 지정한 페이지 크기·정렬 기준으로 나누어 가져와 화면 로딩과 메모리 부담을 줄임
     Page<Invoice> findAll(Pageable pageable);

    // 공급하는 쪽 이름으로 일치하는 세금계산서 목록을 찾아 냄
    List<Invoice> findBysupplierName(String supplierName);

    // 거래처 이름으로 일치하는 세금계산서 목록을 찾아 냄
    List<Invoice> findByCustomerName(String customerName);

    // 발행 날짜로 일치하는 세금계산서 목록을 찾아 냄
    List<Invoice> findByIssueDate(LocalDate issueDate);

    // 처리·발행 상태로 일치하는 세금계산서 목록을 찾아 냄
    List<Invoice> findBystatus(String status);

    // [이슈해결] 시작일과 종료일 사이의 기간에 발행된 세금계산서 목록을 찾아 냄 (기간·부가세 집계 조회에 활용)
    List<Invoice> findByIssueDateBetween(
            LocalDate startDate,
            LocalDate endDate
    );

    // [이슈해결] 최소 금액과 최대 금액 사이의 합계 금액을 가진 세금계산서 목록을 찾아 냄 (금액 범위 조건 검색에 활용)
    List<Invoice> findByTotalAmountBetween(
            Integer minAmount,
            Integer maxAmount
    );

    // [이슈해결] 이미 등록된 세금계산서 번호인지 미리 확인해 번호 중복으로 인한 저장 오류를 막는 검사 기능
    boolean existsByInvoiceNumber(String invoiceNumber);
}
