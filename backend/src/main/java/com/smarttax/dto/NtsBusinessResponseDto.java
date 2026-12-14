package com.smarttax.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.util.List;

// [이슈해결] 국세청 사업자 조회 응답에서 불필요한 추가 항목이 와도 깨지지 않게 받아 오는 묶음
@Getter
@NoArgsConstructor
@JsonIgnoreProperties(ignoreUnknown = true)
public class NtsBusinessResponseDto {

    // [이슈해결] 국세청 응답 상태 코드 (이름이 달라도 맞물리게 연결)
    @JsonProperty("status_code")
    private String statusCode;
    // 조회된 사업자 정보 목록
    private List<NtsItem> data;

    // [이슈해결] 사업자 한 곳의 상세 정보 묶음 (새 항목이 늘어나도 오류 없이 무시하고 읽음)
    @Getter
    @NoArgsConstructor
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class NtsItem {
        // 사업자등록번호
        private String b_no;
        // 상호명
        private String b_nm;
        // 대표자명
        private String p_nm;
        // 업태
        private String b_acr;
        // 과세 유형
        private String tax_type;


    }
}
