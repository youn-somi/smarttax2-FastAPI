package com.smarttax.dto;

import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor

// [이슈해결] 비밀번호 찾기 할 때 화면에서 받아 오는 아이디와 이메일 묶음
public class FindPasswordRequestDto {
    // 입력한 아이디 (철자가 usesId로 적혀 있음)
    private String usesId;
    // 가입할 때 쓴 이메일
    private String email;

}
