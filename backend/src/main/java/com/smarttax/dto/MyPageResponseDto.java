package com.smarttax.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
// 내 정보 화면에 보여 줄 값 묶음
public class MyPageResponseDto {

    // 로그인 아이디
    private String userId;
    // 사용자 이름
    private String userName;
    // 이메일
    private String email;
    // [이슈해결] 주소 (내 정보 수정·회원탈퇴 흐름과 함께 쓰이는 항목)
    private String address;
}
