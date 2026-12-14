package com.smarttax.dto;

import lombok.Getter;
import lombok.Setter;

// [이슈해결] 내 정보 수정할 때 화면에서 받아 오는 변경값 묶음
@Getter
@Setter
public class MyPageUpdateRequestDto {
    // 바꿀 이름
    private String name;
    // 바꿀 이메일
    private String email;
    // [이슈해결] 바꿀 비밀번호 (회원정보 수정·탈퇴 전 본인 확인/변경 흐름과 연결)
    private String password;
    // 바꿀 주소
    private String address;
}
