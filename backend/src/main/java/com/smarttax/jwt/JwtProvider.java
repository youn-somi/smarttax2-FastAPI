package com.smarttax.jwt;

import io.jsonwebtoken.Jwts;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.util.Date;

// [이슈해결] 로그인용 출입증(JWT)을 직접 발급하고, 위변조나 만료 여부를 검사하며, 안에 적힌 아이디를 꺼내는 핵심 도우미
@Component
public class JwtProvider {

    // [이슈해결] 출입증에 도장을 찍고 검사할 때 쓰는 비밀키 (서버가 켜질 때마다 새로 만들어 외부 노출과 위조를 막음; 다만 서버를 재시작하면 기존 출입증은 다시 검사할 때 무효가 됨)
    private final SecretKey secretkey =
            Jwts.SIG.HS256.key().build();

    //출입증(JWT) 만들기 — 로그인한 사용자 아이디를 넣고 발급 시각·1시간 뒤 만료 시각을 적은 뒤 비밀키 도장을 찍어 문자열로 완성
    public String createToken(String userId) {

        return Jwts.builder()
                .subject(userId)
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + 1000 * 60 * 60))
                .signWith(secretkey)
                .compact();
    }
//출입증이 진짜인지 검사하는 경비원 — 비밀키 도장과 만료 시간을 확인해 정상 출입증이면 통과시키고, 문제가 있으면 사유를 찍은 뒤 거짓으로 돌려보냄
    public boolean validateToken(String token) {
        try {
            Jwts.parser()
                    .verifyWith(secretkey)
                    .build()
                    .parseSignedClaims(token);
            return true;

        } catch (Exception e) {
            System.out.println("JWT 검사 실패 이유 = " + e.getMessage());
            return false;
        }

    }
 //JWT에서 아이디만 꺼내오는 함수 — 검증이 끝난 출입증 내용물에서 주인(사용자 아이디) 정보를 뽑아 냄
    public String getUserId(String token) {
        return Jwts.parser()
                .verifyWith(secretkey)
                .build()
                .parseSignedClaims(token)
                .getPayload()
                .getSubject();
    }
}
