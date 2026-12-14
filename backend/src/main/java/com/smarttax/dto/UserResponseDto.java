package com.smarttax.dto;

import com.smarttax.entity.User;
import lombok.Getter;

@Getter

// [이슈해결] 회원 정보를 화면에 내보낼 때 비밀번호 같은 민감한 값은 빼고 필요한 것만 골라 담는 묶음
public class UserResponseDto {

    // 회원 고유 번호
    private Long id;
    // 로그인 아이디
    private String userId;
    // 회원 이름 (세미콜론이 두 번 찍혀 있지만 동작에는 문제없음)
    private String name;;
    // 이메일
    private String email;
    // 주소 (내 정보 조회·수정 흐름과 함께 쓰이는 항목)
    private String address;


    // 회원 원본 데이터에서 화면에 보여 줄 값들만 뽑아 옮겨 담음
    public UserResponseDto(User user) {
        this.id = user.getId();
        this.userId = user.getUserId();
        this.name =user.getName();
        this.email = user.getEmail();
        this.address = user.getAddress();

    }

}
