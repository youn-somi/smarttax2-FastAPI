package com.smarttax.dto;

import com.smarttax.entity.Vat;
import lombok.Builder;
import lombok.Getter;
import org.springframework.data.domain.Page;

import java.util.List;

@Getter
@Builder
// [이슈해결] 부가세 목록을 페이지 단위로 나누어 화면에 한 번에 전달하는 묶음
public class VatResponseDto {

    // [이슈해결] 현재 페이지에 보여 줄 부가세 내역 목록 (원본 대신 화면용 항목으로 변환해 담음)
    private List<VatItemDto> content;

    // [이슈해결] 현재 보고 있는 페이지 번호 (0부터 시작하는 페이지 기준과 맞물림)
    private int currentPage;

    // 한 페이지에 보여 줄 항목 개수 (기본 10개 기준과 맞물림)
    private int pageSize;

    // 전체 부가세 내역 총 개수
    private long totalElements;

    // 전체 페이지 수
    private int totalPages;

    // [이슈해결] 페이지 단위 원본 데이터를 목록 변환과 페이지 정보(현재 페이지, 크기, 전체 개수·페이지 수)까지 한 번에 묶어 주는 변환기
    public static VatResponseDto from(Page<Vat> vatPage) {
        List<VatItemDto> content = vatPage.getContent().stream().map(VatItemDto::from).toList();

        return VatResponseDto.builder()
                .content(content)
                .currentPage(vatPage.getNumber())
                .pageSize(vatPage.getSize())
                .totalElements(vatPage.getTotalElements())
                .totalPages(vatPage.getTotalPages())
                .build();
    }
}
