package com.smarttax.dto;

import com.smarttax.entity.Vat;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
// [이슈해결] 부가세 내역 한 건을 목록이나 화면에 보여 줄 때 쓰는 항목 묶음
public class VatItemDto {

    // 부가세 내역 고유 번호
    private Long id;
    // [이슈해결] 해당 연도 (연도별 조회·합계 계산 기준)
    private int year;
    // [이슈해결] 해당 분기 (분기별 조회·합계 계산 기준)
    private int quarter;
    // 기준 금액 (공급가액 등 합계 계산에 쓰이는 금액)
    private Long amount;
    // 부가세 금액 (연도·분기별 부가세 합계에 쓰이는 값)
    private Long vatAmount;
    // 등록된 날짜와 시간
    private LocalDateTime createdAt;

    // [이슈해결] 부가세 원본 데이터 한 건을 화면용 항목 묶음으로 한 번에 옮겨 담는 변환기
    public static VatItemDto from(Vat vat) {
        return VatItemDto.builder()
                .id(vat.getId())
                .year(vat.getYear())
                .quarter(vat.getQuarter())
                .amount(vat.getAmount())
                .vatAmount(vat.getVatAmount())
                .createdAt(vat.getCreatedAt())
                .build();
    }


}
