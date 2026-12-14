package com.smarttax.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

// [이슈해결] 세금계산서 한 건과 딸린 품목들을 `invoice` 테이블 기준으로 관리하는 원본 장부
@Entity
@Table(name = "invoice")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Invoice {

    // 세금계산서마다 자동으로 붙는 고유 번호
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // [이슈해결] 세금계산서 번호 (중복 저장을 막아 번호 겹침 예외를 방지)
    @Column(unique = true)
    private String invoiceNumber;

    // [이슈해결] 발행 날짜 (최신순 정렬과 부가세 기간·분기 기준에 활용)
    private LocalDate issueDate;

    // 공급하는 쪽 이름
    private String supplierName;

    // 거래처 이름 (거래처 연결 및 조회 기준)
    private String customerName;

    // 전체 합계 금액
    private Long totalAmount;

    // 부가세 금액 (부가세 연동·합계 계산에 쓰이는 값)
    private Long taxAmount;

    // 공급가액 (세금 제외 금액)
    private Long supplyAmount;

    // 발행 및 처리 상태
    private String status;

    // 세금계산서 구분 (매출·매입 등)
    private String invoiceType;

    // 비고 및 메모
    private String memo;

    // [이슈해결] 세금계산서에 포함된 품목 목록 (부모 저장·삭제 시 함께 처리하고, 목록에서 빠진 품목은 고아 데이터로 남지 않게 정리)
    @Builder.Default
    @OneToMany(
            mappedBy = "invoice",
            cascade = CascadeType.ALL,
            orphanRemoval = true
    )
    private List<Product> products = new ArrayList<>();
}
