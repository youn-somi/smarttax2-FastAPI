package com.smarttax.config;

import com.smarttax.jwt.JwtFilter;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

// 출입문과 비밀번호 잠금 규칙을 정하는 설정 파일
@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    // 방문자 신분증을 먼저 검사하는 출입 담당자
    private final JwtFilter jwtFilter;

    // 비밀번호를 알아볼 수 없게 암호화하는 자물쇠 기계
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    // 우리 화면 주소(내 컴퓨터랑 넷리파이)에서 오는 연결을 허락하는 규칙
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(List.of(
                "http://localhost:5173",
                "https://smarttax2-fastapi.netlify.app"
        ));
        // 쓰기, 읽기, 수정, 삭제 같은 행동 허락 목록
        configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(List.of("*"));
        configuration.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }

    // 실제 출입 통제 규칙을 만드는 곳
    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                .csrf(csrf -> csrf.disable())
                .authorizeHttpRequests(auth -> auth
                        // 로그인 전에도 그냥 들어올 수 있게 열어둔 길들(회원가입, 로그인, 아이디 찾기, 부가세·세금계산서·거래처 길 등)
                        .requestMatchers(
                                "/api/users/signup",
                                "/api/users/login",
                                "/api/users/check-userId",
                                "/api/users/find-userId",
                                "/swagger-ui/**",
                                "/swagger-ui.html",
                                "/v3/api-docs/**",
                                "/api/ai-chat",
                                "/api/vats",
                                "/api/vats/**",
                                "/api/invoices",
                                "/api/invoices/**",
                                "/api/customers/**",
                                "/api/invoices/page",
                                "/error"


                        ).permitAll()
                        // 위에 없는 나머지 길은 로그인한 사람만 통과
                        .anyRequest().authenticated()
                )
                // 일반 검사 전에 신분증 검사부터 먼저 하게 끼워 넣음
                .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}
