package com.smarttax.controller;

import com.smarttax.dto.VatResponseDto;
import com.smarttax.service.VatService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

// 부가세 목록과 합계 조회 요청을 받는 창구 (`/api/vats` 주소 담당)
@RestController
@RequestMapping("/api/vats")
@RequiredArgsConstructor

public class VatController {

    private final VatService vatService;

    // [이슈해결] 연도·분기 선택하거나 페이지 넘길 때 부가세 내역 꺼내 줌 (연도·분기 안 골라도 전체 조회 가능)
    @GetMapping
    public ResponseEntity<VatResponseDto> getVatList(
            @RequestParam(required = false) Integer year,
            @RequestParam(required = false) Integer quarter,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        VatResponseDto response = vatService.getVatList(year, quarter, page, size);
        return  ResponseEntity.ok(response);


    }

    // [이슈해결] 고른 연도·분기의 부가세 합계 금액 계산해서 돌려줌
    @GetMapping("/sum")
    public Long getVatSum(
            @RequestParam(required = false) Integer year,
            @RequestParam(required = false) Integer quarter
    ) {
        return vatService.getVatSum(year, quarter);
    }
}
