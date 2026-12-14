package com.smarttax.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.JoinColumn;
import com.smarttax.entity.Invoice;

// [이슈해결] 부가세 집계·연동 내역을 데이터베이스에 저장하는 원본 장부 (세금계산서와 연결되어 합계·기간 조회에 쓰임)
@Entity
@Getter
@NoArgsConstructor

public class Vat {

    // 부가세 내역마다 자동으로 붙는 고유 번호
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // [이슈해결] 귀속 연도 (연도별 부가세 조회·합계 계산 기준)
    private int year;
    // [이슈해결] 귀속 분기 (분기별 부가세 조회·합계 계산 기준)
    private int quarter;
    // 부가세 산정의 기준 금액
    private Long amount;
    // 실제 부가세 금액 (연도·분기별 합계 계산에 반영)
    private Long vatAmount;
    // 부가세 내역이 생성된 날짜와 시간 (최신순 정렬·이력 추적 기준)
    private LocalDateTime createdAt;

    // [이슈해결] 원본 세금계산서 연결 (세금계산서 연동 및 삭제·정리 시 연관 관계를 함께 다루기 위한 참조)
    @ManyToOne
    @JoinColumn(name = "invoice_id")
    private Invoice invoice;

    // 부가세 내역 생성 시 연도·분기·기준금액·부가세액·생성일시를 한 번에 채워 넣는 생성자
    public Vat (
            int year,
            int quarter,
            Long amount,
            Long vatAmount,
            LocalDateTime createdAt
    ) {
        this.year=year;
        this.quarter=quarter;
        this.amount=amount;
        this.vatAmount=vatAmount;
        this.createdAt=createdAt;
    }

    // [이슈해결] 부가세 내역에 연결할 세금계산서를 나중에 지정·갱신하는 메서드 (세금계산서 연동 흐름과 연결)
    public void setInvoice(Invoice invoice) {
        this.invoice=invoice;
    }




}
