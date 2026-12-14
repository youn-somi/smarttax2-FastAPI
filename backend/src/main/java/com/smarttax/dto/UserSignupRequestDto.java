package com.smarttax.dto;

import lombok.Getter;
import lombok.Setter;

// [이슈해결] 회원가입할 때 화면에서 입력한 가입 정보를 받아 오는 묶음 (중복 아이디 확인·비밀번호 처리 흐름과 연결)
@Getter
@Setter
public class UserSignupRequestDto {
    // 가입할 로그인 아이디 (중복 확인 대상)
    private String userId;
    // 가입할 비밀번호
    private String password;
    // 회원 이름
    private String name;
    // 이메일 (아이디·비밀번호 찾기에 활용되는 항목)
    private String email;
    // 주소 (내 정보 조회·수정과 함께 쓰이는 항목)
    private String address;
}
