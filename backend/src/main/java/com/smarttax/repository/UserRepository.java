package com.smarttax.repository;

import com.smarttax.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

// [이슈해결] 회원 장부에서 아이디 중복 확인, 로그인·내 정보 조회, 이메일 기반 계정 찾기 및 본인 확인을 처리할 수 있게 기본 저장소 기능을 물려받는 연결 통로
public interface UserRepository extends JpaRepository<User, Long> {

    // [이슈해결] 이미 가입된 아이디인지 미리 확인해 중복 가입을 막는 검사 기능
    boolean existsByUserId(String  userId);
    // [이슈해결] 로그인 아이디로 회원 정보를 찾아 냄 (없을 수도 있는 경우를 안전하게 감싸 반환해 로그인·조회·정보 수정·탈퇴 흐름에서 활용)
    Optional<User> findByUserId(String userId);
    // [이슈해결] 등록된 이메일로 회원 정보를 찾아 냄 (아이디 찾기 및 이메일 중복·조회 흐름에 활용)
    Optional<User> findByEmail(String email);
    // [이슈해결] 아이디와 이메일이 둘 다 일치하는 회원을 찾아 냄 (비밀번호 찾기·재설정 전 본인 확인 단계에 활용)
    Optional<User> findByUserIdAndEmail(String userId, String email);



}
