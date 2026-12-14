package com.smarttax.dto;

import com.smarttax.entity.Product;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Getter
@Setter

// 세금계산서 등록할 때 화면에서 한 번에 받아 오는 입력값 묶음
public class InvoiceRequestDto {
    // [이슈해결] 세금계산서 번호 (중복 확인과 겹침 방지에 쓰임)
    private String invoiceNumber;

    // 발행 날짜 (최신순 정렬과 기간·분기 계산 기준)
    private LocalDate issueDate;

    // 공급하는 쪽 이름
    private String supplierName;

    // 거래처 이름 (거래처 검색과 연결에 쓰임)
    private String customerName;

    // 전체 합계 금액
    private Long totalAmount;

    // 부가세 금액 (부가세 연동에 쓰임)
    private Long taxAmount;

    // 공급가액 (세금 뺀 순수 금액)
    private Long supplyAmount;

    // 발행·진행 상태
    private String status;

    // 세금계산서 종류 (매출·매입 등)
    private String invoiceType;

    // 메모
    private String memo;

    // [이슈해결] 세금계산서 한 장에 들어가는 품목 여러 줄 목록
    private List<Product> products = new ArrayList<>();
}
