package com.smarttax.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

// 첫 화면 주소로 들어올 때 응답을 내보내는 창구
@RestController


public class HomeController {
    // 맨 앞 주소로 들어오면 "홈" 글자를 돌려줌 (서버 살아있는지 확인할 때도 쓰임)
    @GetMapping("/")
    public String  home() {
        return  "홈";
    }
}
