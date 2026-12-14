package com.smarttax;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

// [이슈해결] 스마트택스(SmartTax) 백엔드 서버 전체를 켜고, 컨트롤러·서비스·저장소·보안 설정 등 필요한 부품들을 한꺼번에 준비해 실행하는 시작점
@SpringBootApplication
public class SmarttaxApplication {

    // [이슈해결] 프로그램 실행 시 가장 먼저 불려 서버 환경을 구성하고 요청을 받을 수 있는 상태로 띄워 줌
    public static void main(String[] args) {
        SpringApplication.run(
                SmarttaxApplication.class,
                args);
    }

}
