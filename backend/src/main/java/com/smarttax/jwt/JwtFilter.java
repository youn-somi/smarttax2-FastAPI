package com.smarttax.jwt;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Collections;

// [이슈해결] 요청이 들어올 때마다 출입증(토큰)을 검사해 로그인된 사용자 정보를 안전하게 기록하는 문지기 역할
@Component
@RequiredArgsConstructor
public class JwtFilter extends OncePerRequestFilter {

    // 출입증(토큰)이 진짜인지 확인하고 안에 적힌 아이디를 꺼내 주는 도우미
    private final JwtProvider jwtProvider;

    // 요청 한 건당 한 번씩 거쳐 가며 로그인 출입증 확인과 다음 단계 넘기기를 처리함
    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {

        // 요청 머리말(Authorization)에서 출입증 문자열을 꺼냄
        String token = request.getHeader("Authorization");

        // 출입증이 있고 정해진 접두사("Bearer ")로 시작하는지 확인
        if (token != null && token.startsWith("Bearer ")) {
            // 앞부분("Bearer ") 7글자를 잘라내어 실제 출입증 값만 남김
            token = token.substring(7);

            try {
                // 출입증이 유효기간·위변조 검사에서 통과했는지 확인
                if (jwtProvider.validateToken(token)) {
                    // 출입증에서 로그인한 사용자 아이디를 꺼냄
                    String userId = jwtProvider.getUserId(token);

                    // [이슈해결] 꺼낸 사용자 아이디로 현재 요청의 로그인 신분증을 만들어 보관함 (비밀번호는 이미 검증 끝났으므로 비워 둠)
                    UsernamePasswordAuthenticationToken authentication =
                            new UsernamePasswordAuthenticationToken(
                                    userId,
                                    null,
                                    Collections.emptyList()
                            );

                    // 이후 로직(컨트롤러·서비스 등)에서 누가 요청했는지 알 수 있도록 현재 요청 공간에 등록
                    SecurityContextHolder.getContext()
                            .setAuthentication(authentication);
                }
            } catch (Exception e) {
                // [이슈해결] 출입증이 만료되었거나 이상하더라도 여기서 바로 막아 버리지 않고 다음 단계로 넘겨, 로그인 불필요 경로는 그대로 열리고 보호된 경로는 뒤에서 정식으로 거절되게 함
            }
        }

        // 출입증 확인 여부와 상관없이 원래 가려던 다음 처리 흐름으로 요청을 이어 보냄
        filterChain.doFilter(request, response);
    }
}
