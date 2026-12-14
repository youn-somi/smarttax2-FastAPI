package com.smarttax.service;

import com.smarttax.dto.UserLoginRequestDto;
import com.smarttax.dto.UserSignupRequestDto;
import com.smarttax.entity.User;
import com.smarttax.jwt.JwtProvider;
import com.smarttax.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Optional;

// [이슈해결] 회원가입, 로그인 및 출입증(JWT) 발급, 아이디 중복·조회·마스킹, 임시 비밀번호 재설정까지 회원 인증 흐름 전반을 맡는 서비스 계층
@Service
@RequiredArgsConstructor

public class UserService {

    // 회원 장부(저장소)에서 아이디 중복 확인, 회원 조회 및 저장을 처리하는 연결 창구
    private final UserRepository userRepository;
    // 비밀번호를 암호화해 저장하고, 입력값과 저장된 암호화 비밀번호가 맞는지 비교하는 도우미
    private final PasswordEncoder passwordEncoder;
    // 로그인 검증이 끝난 사용자에게 출입증(JWT)을 만들어 주는 도우미
    private final JwtProvider jwtProvider;

    // [이슈해결] 회원가입 처리 — 이미 쓰이는 아이디면 가입을 막고, 비밀번호는 암호화한 뒤 이름·이메일·주소와 함께 회원 장부에 저장함
    public void signup(UserSignupRequestDto dto) {

        //아이디 중복확인 — 같은 아이디가 이미 있으면 중복 가입을 막음
        if(userRepository.existsByUserId(dto.getUserId())) {
            throw new RuntimeException("이미 존재하는 아이디 입니다.");
        }

        //회원 생성
        User user = new User();

        user.setUserId(dto.getUserId());
        // [이슈해결] 원본 비밀번호를 그대로 두지 않고 암호화해서 넣어 계정 정보 유출 시에도 원문이 드러나지 않게 함
        user.setPassword(
                passwordEncoder.encode(dto.getPassword()));
        user.setName(dto.getName());
        user.setEmail(dto.getEmail());
        user.setAddress(dto.getAddress());

        //DB 저장
        userRepository.save(user);
    }

    //========로그인 추가 ================
    // [이슈해결] 로그인 검증 및 출입증 발급 — 아이디 존재 여부와 암호화된 비밀번호 일치 여부를 차례로 확인한 뒤 통과하면 로그인용 출입증(JWT)을 발급함
    public String login(UserLoginRequestDto dto) {

        //아이디로 회원찾기 (회원 여부가 불확실한 상태를 감싼 봉투 형태로 받아 옴)
        Optional<User> userOptional =
                userRepository.findByUserId(dto.getUserId());

        // [이슈해결] 가입되지 않은 아이디면 바로 예외를 던져 빈 값으로 다음 단계에 넘어가는 오류를 막음
        if (userOptional.isEmpty()) {
            throw new RuntimeException("아이디가 존재하지 않습니다.");
        }

        //봉투 에서 user 꺼내기
        User user = userOptional.get();

        //비밀번호 확인 — 입력한 평문 비밀번호와 DB에 암호화되어 저장된 비밀번호가 맞는지 검사
        if(!passwordEncoder.matches(dto.getPassword(), user.getPassword())) {
            throw new RuntimeException("비밀번호가 일치 하지 않습니다.");
        }
        //로그인 성공
        System.out.println("로그인 성공");

        //출입증 발급 — 검증된 아이디를 담아 요청마다 쓸 출입증 문자열을 만들어 돌려줌
        return  jwtProvider.createToken(user.getUserId());


    }
    // 입력한 아이디가 이미 가입되어 있는지 중복 여부를 확인함
    public boolean checkUserId(String userId) {
        return  userRepository.existsByUserId(userId);
    }

    // [이슈해결] 아이디로 회원을 찾고, 해당 회원이 없으면 안내 예외를 던져 빈 값으로 이어지는 오류를 막음
    public  User findUserByUserId(String userId) {
        return userRepository.findByUserId(userId)
                .orElseThrow(()->
                        new RuntimeException("사용자를 찾을 수 없습니다."));

    }

    // [이슈해결] 가입 이메일로 회원을 찾아 아이디를 바로 노출하지 않고 일부를 별표(`*`)로 가린 형태로 돌려줌 (아이디 찾기용)
    public String  findUserIdByEmail(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(()->
                                new RuntimeException("해당 이메일로 가입된 회원이 없습니다.") );
                return maskUuerId(user.getUserId());
    }
    // [이슈해결] 아이디 앞부분 최대 2글자만 남기고 나머지는 별표(`*`)로 가려 화면에 안전하게 표시함 (참고: 메서드명에 오타 `maskUuerId`가 있으므로 호출 시 확인 필요)
    private String maskUuerId(String userId) {
        int keepLength = Math.min(2, userId.length() -1);
        String masked = userId.substring(0, keepLength);
        masked = masked + "*".repeat(Math.max(3, userId.length() - keepLength));
        return  masked;

    }
    // [이슈해결] 아이디와 이메일이 함께 맞는지 본인 확인 후 5자리 숫자가 붙은 임시 비밀번호를 생성해 암호화 저장하고, 안내용 임시 비밀번호 문자열을 돌려줌
    public String resetPassword(String userId, String email){
        User user = userRepository.findByUserIdAndEmail(userId, email)
                .orElseThrow(()-> new RuntimeException("아이디 또는 이메일이 일치하지 않습니다."));
        String tempPassword = "tmp" + (int)(Math.random() * 90000 + 10000);
        // [이슈해결] 임시 비밀번호도 암호화해서 저장해야 일반 로그인 시 비밀번호 검증 로직과 동일하게 동작함
        user.setPassword(passwordEncoder.encode(tempPassword));
        userRepository.save(user);
        return  tempPassword;

    }
}
