package com.smarttax.service;

import com.smarttax.dto.VatResponseDto;
import com.smarttax.entity.Vat;
import com.smarttax.repository.VatRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

// [이슈해결] 연도·분기 조건별 부가세 목록 페이지 조회와 세액 합계 계산을 맡는 서비스 계층
@Service
@RequiredArgsConstructor
public class VatService {

    // 부가세 장부(저장소)에서 조건별 목록과 합계 수치를 가져오는 연결 창구
    private final VatRepository vatRepository;

    // [이슈해결] 최신 등록순(`createdAt` 내림차순) 정렬과 페이지 번호·크기를 묶어 동적 조회를 실행하고, 엔티티 페이지 묶음을 화면 응답용 DTO 구조로 변환해 돌려줌
    public VatResponseDto getVatList(Integer year, Integer quarter, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));

        // [이슈해결] 연도나 분기가 비어 있어도 오류가 나지 않고 전체·연도별·분기별 조회를 유연하게 처리하는 동적 조회 호출
        Page<Vat> vatPage = vatRepository.findByYearAndQuarterDynamic(year, quarter, pageable);

        return VatResponseDto.from(vatPage);
    }
    // [이슈해결] 조건에 맞는 부가세 합계를 구하되, 대상 내역이 없어 결과가 비어 있으면 `null` 대신 `0L`을 돌려줘 화면 계산·표시 오류를 막음
    public Long getVatSum(Integer year, Integer quarter) {
        Long sum = vatRepository.sumVatAmount(year, quarter);
        return sum != null? sum : 0L;
    }
}
