package com.smarttax.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

// 기능 설명서를 자동으로 만들어 주는 설정 파일
@Configuration
public class SwaggerConfig {

    // 설명서 화면에서 로그인 출입증을 입력할 수 있게 만드는 부분
    @Bean
    public OpenAPI customOpenAPI() {

        return new OpenAPI()
                // 설명서에서 기능 시험할 때 출입증이 필요하다고 표시
                .addSecurityItem(
                        new SecurityRequirement()
                                .addList("bearerAuth")
                )
                .components(
                        new Components()
                                // 출입증 입력 칸을 만드는 설정
                                .addSecuritySchemes(
                                        "bearerAuth",
                                        new SecurityScheme()
                                                .name("Authorization")
                                                .type(SecurityScheme.Type.HTTP)
                                                .scheme("bearer")
                                                .bearerFormat("JWT")
                                )
                );
    }
}
