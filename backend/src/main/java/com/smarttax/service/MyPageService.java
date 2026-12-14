package com.smarttax.service;

import com.smarttax.dto.MyPageResponseDto;
import com.smarttax.dto.MyPageUpdateRequestDto;
import com.smarttax.entity.User;
import com.smarttax.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

// [이슈해결] 로그인한 회원의 내 정보 조회, 부분 수정, 회원 탈퇴를 처리하는 서비스 계층
@Service
@RequiredArgsConstructor
public class MyPageService {

    // 회원 장부(저장소)에서 사용자 정보를 찾고 수정·삭제를 반영하는 연결 창구
    private final UserRepository userRepository;
    // 새 비밀번호를 평문이 아닌 암호화된 형태로 바꾸어 안전하게 저장하게 돕는 도우미
    private final PasswordEncoder passwordEncoder;

    // [이슈해결] 로그인 아이디로 회원을 찾은 뒤(없으면 예외 처리) 비밀번호 같은 민감 필드를 빼고 화면용 응답 양식(DTO)으로 옮겨 담아 돌려줌
    public MyPageResponseDto getMyPage(String userId) {
        User user = userRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("사용자를 찾을 수 없습니다."));

        return new MyPageResponseDto(
                user.getUserId(),
                user.getName(),
                user.getEmail(),
                user.getAddress()
        );
    }

    // [이슈해결] 내 정보 수정 시 빈 값으로 기존 데이터가 지워지지 않도록 입력된 항목만 골라 반영하고, 새 비밀번호가 있을 때만 암호화해 저장함
    public void updateMyPage(String userId, MyPageUpdateRequestDto dto) {

        User user = userRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("사용자를 찾을 수 없습니다."));

        // 1. 이름 수정 (비어 있지 않은 새 값이 들어왔을 때만 기존 이름 교체)
        if (dto.getName() != null && !dto.getName().isEmpty()) {
            user.setName(dto.getName());
        }

        // 2. 이메일 수정 (비어 있지 않은 새 값이 들어왔을 때만 기존 이메일 교체)
        if (dto.getEmail() != null && !dto.getEmail().isEmpty()) {
            user.setEmail(dto.getEmail());
        }

        // 3. 주소 수정 (전달된 값이 null이 아니면 빈 문자열로 주소를 비우는 수정도 허용해 반영)
        if (dto.getAddress() != null) {
            user.setAddress(dto.getAddress());
        }

        // 4. 비밀번호 수정 (공백을 뺀 값이 있을 때만 암호화해 덮어쓰고, 비워 두면 기존 비밀번호 유지; 메서드명에 오타 `deletMyPage`가 있으므로 탈퇴 호출 시 이름 확인 필요)
        if (dto.getPassword() != null && !dto.getPassword().trim().isEmpty()) {
            String encodedPassword = passwordEncoder.encode(dto.getPassword());
            user.setPassword(encodedPassword);
        }

        userRepository.save(user);
    }

    // [이슈해결] 회원 탈퇴 처리 — 대상 회원을 먼저 확인(없으면 예외 처리)한 뒤 회원 장부에서 계정을 삭제함 (메서드명에 오타 `deletMyPage`가 있으므로 호출 시 확인 필요)
    public void deletMyPage(String userId) {

        User user = userRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("사용자를 찾을 수 없습니다."));

        userRepository.delete(user);
    }

}
