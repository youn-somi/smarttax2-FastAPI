package com.smarttax.service;


import com.smarttax.dto.NtsBusinessResponseDto;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.Map;

// [이슈해결] 외부 국세청 사업자등록 상태 조회 API와 통신해 실제 사업자 여부를 받아 오는 서비스 계층
@Service
@RequiredArgsConstructor
public class NtsApiService {
    // 설정 파일(`nts.api-key`)에서 읽어 온 국세청 공공데이터 인증키
    @Value("${nts.api-key}")
    private String apiKey;

    // [이슈해결] 외부 국세청 API로 HTTP 요청을 보내고 응답을 받아 내는 클라이언트 (기본 `RestClient`를 생성해 별도 설정 없이 즉시 호출 가능하게 함)
    private final RestClient restClient = RestClient.create();
    // [이슈해결] 사업자등록번호 한 건을 국세청 상태 조회 주소로 보내고, 응답 본문을 미리 맞춰 둔 DTO 구조로 변환해 돌려줌
    public NtsBusinessResponseDto checkBusinessNumber(String businessNumber) {
        // 인증키와 JSON 응답 옵션을 붙인 국세청 사업자 상태 조회 호출 주소
        String url = "https://api.odcloud.kr/api/nts-businessman/v1/status"
                + "?serviceKey=" + apiKey
                + "&returnJson=Y";

        // 국세청 API가 요구하는 `{"b_no": ["사업자번호"]}` 형식의 요청 본문을 JSON으로 담아 POST 호출하고 응답을 DTO로 변환
        NtsBusinessResponseDto response = restClient.post()
                .uri(url)
                .contentType(MediaType.APPLICATION_JSON)
                .body(Map.of("b_no", List.of(businessNumber)))
                .retrieve()
                .body(NtsBusinessResponseDto.class);
        return response;
    }
}
