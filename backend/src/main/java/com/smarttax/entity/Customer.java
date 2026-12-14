package com.smarttax.entity;

import jakarta.persistence.*;
import lombok.*;

// [이슈해결] 거래처 정보를 `customer` 테이블에 한 건씩 저장하는 원본 장부
@Entity
@Table(name = "customer")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder

public class Customer {
    // 거래처마다 자동으로 붙는 고유 번호
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // 거래처 상호명 (세금계산서 발행·조회 시 거래처 연결 기준)
    private String companyName;

    // 대표자명 (국세청 사업자 조회 결과와 맞물리는 항목)
    private String ceoName;

    // [이슈해결] 사업자등록번호 (중복 확인 및 국세청 사업자 상태 연동에 쓰이는 핵심 기준값)
    private String businessNumber;

    // 거래처 연락처
    private String phone;

    // 거래처 주소
    private String address;

    // 거래처 이메일
    private String email;

    // 거래처 담당자 이름
    private String managerName;

}
