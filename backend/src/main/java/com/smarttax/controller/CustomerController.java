package com.smarttax.controller;

import com.smarttax.dto.NtsBusinessResponseDto;
import com.smarttax.entity.Customer;
import com.smarttax.service.CustomerService;
import com.smarttax.service.NtsApiService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

// 거래처 관리 요청을 받아서 처리하는 창구(`/api/customers` 주소 담당)
@RestController
@RequestMapping("/api/customers")
@RequiredArgsConstructor
public class CustomerController {

    private final CustomerService customerService;

    // 거래처 새로 저장할 때
    @PostMapping
    public Customer saveCustomer(
            @RequestBody Customer customer
    ) {
        return customerService.saveCustomer(customer);

    }

    // 거래처 목록을 페이지 단위로 꺼내 줄 때
    @GetMapping
    public Page<Customer> findAllCustomers(Pageable pageable) {
        return customerService.findAllCustomer(pageable);

    }

    // 거래처 한 곳 상세 내용 꺼내 줄 때
    @GetMapping("/{id}")
    public Customer findCustomerById(
            @PathVariable Long id
    ) { return  customerService.findCustomerById(id);

    }

    // 거래처 정보 수정할 때
    @PutMapping("/{id}")
     public Customer updateCustomer(
             @PathVariable Long id,
             @RequestBody Customer customer
    ) {
        return customerService.updateCustomer(id, customer);
    }

    // 거래처 삭제할 때
    @DeleteMapping("/{id}")
    public void deleteCustomer (
            @PathVariable Long id
    ) {
        customerService.deleteCustomer(id);
    }

    // [이슈해결] 고객명 검색할 때 쓰는 길
    @GetMapping("/search")
    public List<Customer> findByCompanyName(@RequestParam String  companyName) {
        return customerService.findByCompanyName(companyName);
    }

    // [이슈해결] 사업자번호 중복확인 누를 때 쓰는 길 (중복확인 안 하면 등록 못 하게 막는 용도)
    @GetMapping("/check-businessNumber")
    public boolean checkBusinessNumber( @RequestParam String businessNumber) {
        return customerService.checkBusinessNumber(businessNumber);
    }

    private  final NtsApiService ntsApiService;

    // [이슈해결] 진짜 있는 사업자번호인지 국세청에 물어보는 길
    @GetMapping("/check-nts")
    public NtsBusinessResponseDto chekNts(@RequestParam String businessNumber) {
        return ntsApiService.checkBusinessNumber(businessNumber);
    }
}
