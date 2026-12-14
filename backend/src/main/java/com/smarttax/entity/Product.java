package com.smarttax.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

// [이슈해결] 세금계산서 안에 들어가는 개별 품목 줄을 `product` 테이블에 저장하는 원본 장부
@Entity
@Table(name = "product")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Product {

    // 품목 한 줄마다 자동으로 붙는 고유 번호
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // 품목명
    private String productName;

    // 수량
    private Integer quantity;

    // 단가
    private Long unitPrice;

    // 품목별 공급가액 (세금 뺀 금액)
    private Long supplyAmount;

    // 품목별 부가세 금액
    private Long taxAmount;

    // [이슈해결] 소속 세금계산서 연결 (세금계산서 삭제·목록 정리 시 함께 처리되며, 응답 변환 시 순환 참조가 생기지 않도록 막음)
    @JsonIgnore
    @ManyToOne
    @JoinColumn(name = "invoice_id")
    private Invoice invoice;
}
