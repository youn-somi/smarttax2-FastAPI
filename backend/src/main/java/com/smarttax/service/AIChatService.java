package com.smarttax.service;

import com.smarttax.entity.AIChat;
import com.smarttax.repository.AIChatRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

// [이슈해결] AI 상담 대화 내역을 저장하고 불러오는 업무 처리를 맡는 서비스 계층
@Service
@RequiredArgsConstructor

public class AIChatService {
    // AI 대화 장부(저장소)에 접근해 실제 읽기·쓰기를 요청하는 연결 창구
    private final AIChatRepository aiChatRepository;

    // [이슈해결] 주고받은 AI 질문·답변 한 건을 장부에 저장하고 저장된 결과를 돌려줌 (참고: 메서드명에 오타 `savChat`가 있으므로 호출 시 이름 확인 필요)
    public AIChat savChat(AIChat aiChat) {
        return aiChatRepository.save(aiChat);
    }
    // [이슈해결] 저장된 전체 AI 대화 기록 목록을 한꺼번에 꺼내 줌 (참고: 메서드명에 오타 `finAllChats`가 있으므로 호출 시 이름 확인 필요)
    public List<AIChat> finAllChats() {
        return aiChatRepository.findAll();
    }
}
