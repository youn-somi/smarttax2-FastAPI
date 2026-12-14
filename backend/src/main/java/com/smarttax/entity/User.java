package com.smarttax.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

// [이슈해결] 회원 계정 정보를 `users` 테이블에 저장하는 원본 장부
@Entity
@Table(name = "users")
@Getter
@Setter
@NoArgsConstructor
public class User {
    // 회원마다 자동으로 붙는 고유 번호
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // [이슈해결] 로그인 아이디 (비어 있을 수 없고, 중복 가입을 막아 고유하게 유지)
    @Column(nullable = false, unique = true)
    private String userId;

    // [이슈해결] 로그인 비밀번호 (필수 입력 값이며, 로그인·본인확인·비밀번호 변경·탈퇴 검증에 쓰임)
    @Column(nullable = false)
    private String password;

    // [이슈해결] 회원 이름 (필수 입력 값이며, 본인확인·회원정보 조회 및 수정에 쓰임)
    @Column(nullable = false)
    private String name;

    // [이슈해결] 이메일 (중복 등록을 막아 고유하게 관리하며, 아이디·비밀번호 찾기 및 내 정보 수정에 활용)
    @Column(unique = true)
    private String email;

    // [이슈해결] 주소 (회원가입 시 받아 내 정보 조회·수정 흐름과 함께 쓰이는 항목)
    @Column
    private String address;
}
