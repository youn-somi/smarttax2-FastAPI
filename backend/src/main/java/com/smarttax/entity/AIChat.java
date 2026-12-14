package com.smarttax.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import lombok.*;

// [이슈해결] AI 대화 내역(질문과 답변)을 데이터베이스에 한 건씩 저장하는 원본 장부
@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder

public class AIChat {
    // 대화 기록마다 자동으로 붙는 고유 번호
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY )
    private Long id;

    // 사용자가 AI에게 물어본 질문 내용
    private String question;

    // AI가 답해 준 답변 내용
    private String answer;
}
