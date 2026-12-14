package com.smarttax.controller;

import com.smarttax.entity.AIChat;
import com.smarttax.service.AIChatService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

// 도우미 대화 내용을 주고받는 창구(`/api/ai-chat` 주소 담당)
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/ai-chat")

public class AIChatController {

    // 실제 대화 저장과 조회를 처리하는 일꾼
    private final AIChatService aiChatService;

    // 보낸 대화 내용을 저장해 달라고 요청받을 때
    @PostMapping
    public AIChat saveChat(@RequestBody AIChat aiChat) {
        return  aiChatService.savChat(aiChat);
    }

    // 저장된 대화 목록을 달라고 요청받을 때
    @GetMapping
    public List<AIChat> findAllChats() {
        return aiChatService.finAllChats();
    }


}
