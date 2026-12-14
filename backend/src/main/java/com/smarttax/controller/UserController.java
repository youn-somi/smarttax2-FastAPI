package com.smarttax.controller;

import com.smarttax.dto.FindPasswordRequestDto;
import com.smarttax.dto.UserLoginRequestDto;
import com.smarttax.dto.UserSignupRequestDto;
import com.smarttax.jwt.JwtProvider;
import com.smarttax.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

// 회원가입, 로그인, 계정 찾기 요청을 받는 창구(`/api/users` 주소 담당)
@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {
    private  final UserService userService;
    private final JwtProvider jwtProvider;

    // 회원가입할 때 입력받은 내용 넘겨서 가입 처리
    @PostMapping("/signup")
    public String signup(
            @RequestBody UserSignupRequestDto dto
            ) {
        userService.signup(dto);

        return "회원가입 성공";
    }

    // 로그인할 때 아이디·비밀번호 확인하고 출입증 받아옴
    @PostMapping("/login")
    public String login(
            @RequestBody UserLoginRequestDto dto
    ) {
       return userService.login(dto);

    }

    // [이슈해결] 회원가입 전에 이미 있는 아이디인지 중복 확인하는 길
    @GetMapping("/check-userId")
    public boolean checkUserId(
            @RequestParam String userId
    )
    {
        boolean exists_id = userService.checkUserId(userId);
        return exists_id;
    }

    // [이슈해결] 이메일로 내 아이디 찾아 줄 때
    @GetMapping("/find-userId")
    public String findUserId(@RequestParam String email) {
        return userService.findUserIdByEmail(email);
    }

    // [이슈해결] 아이디랑 이메일 확인하고 비밀번호 다시 설정할 때
    @PostMapping("/find-password")
    public String findPasswod(@RequestBody FindPasswordRequestDto dto) {
        return userService.resetPassword(dto.getUsesId(), dto.getEmail());
    }

    // [이슈해결] 지금 누가 로그인한 상태인지 출입증 보고 확인해 줄 때
    @GetMapping("/me")
    public String me (

            @RequestHeader ("Authorization") String authorization
    ) {
        String token = authorization.substring(7);
        String userId= jwtProvider.getUserId(token);

        return userId + "님 로그인 상태입니다. ";
    }
}
