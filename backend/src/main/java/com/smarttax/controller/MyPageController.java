package com.smarttax.controller;

import com.smarttax.dto.MyPageResponseDto;
import com.smarttax.dto.MyPageUpdateRequestDto;
import com.smarttax.jwt.JwtProvider;
import com.smarttax.service.MyPageService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

// 내 정보 관리 요청을 받는 창구(`/api/mypage` 주소 담당)
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/mypage")
public class MyPageController {
    private final MyPageService myPageService;

    // 출입증에서 로그인한 사람 아이디를 꺼내 주는 도구
    private final JwtProvider jwtProvider;

    // 내 정보 화면 내용 꺼내 줄 때 (출입증 앞 7글자 떼고 아이디 확인)
    @GetMapping
    public MyPageResponseDto getMyPage(
            @RequestHeader("Authorization") String authorization
    )
    {
        String token = authorization.substring(7);
        String userId = jwtProvider.getUserId(token);

        return myPageService.getMyPage(userId);
    }

    // 내 정보 수정할 때 (출입증으로 본인 확인 후 수정)
    @PutMapping
    public void updateMyPage(
            @RequestHeader("Authorization") String authorization,
            @RequestBody MyPageUpdateRequestDto dto

            ) {
        String token = authorization.substring(7);
        String userId = jwtProvider.getUserId(token);

        myPageService.updateMyPage(userId, dto);
    }

    // [이슈해결] 회원탈퇴 할 때 (출입증으로 본인 확인 후 계정 삭제)
    @DeleteMapping
    public void deletMyPage(
            @RequestHeader("Authorization") String authorization

    ) {
        String token = authorization.substring(7);
        String userId = jwtProvider.getUserId(token);

        myPageService.deletMyPage(userId);
    }

}
