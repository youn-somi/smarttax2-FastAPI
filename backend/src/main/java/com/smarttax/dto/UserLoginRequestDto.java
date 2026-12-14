package com.smarttax.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

// [이슈해결] 로그인할 때 빈칸이나 공백만 입력되는 걸 막고 아이디·비밀번호를 받아 오는 묶음
@Getter
@Setter
public class UserLoginRequestDto {

    // [이슈해결] 로그인 아이디 (비어 있거나 공백만 있으면 막음)
    @NotBlank
    private  String userId;

    // [이슈해결] 로그인 비밀번호 (비어 있거나 공백만 있으면 막음)
    @NotBlank
    private String password;
}
