package com.smarttax.repository;

import com.smarttax.entity.AIChat;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

// [이슈해결] AI 대화 기록 장부에서 질문과 답변을 저장·조회·삭제할 수 있게 기본 창고 기능을 한 번에 물려받는 연결 통로
public interface AIChatRepository extends JpaRepository<AIChat, Long> {

}
