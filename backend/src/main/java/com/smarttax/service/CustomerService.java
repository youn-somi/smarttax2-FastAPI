package com.smarttax.service;

import com.smarttax.dto.NtsBusinessResponseDto;
import com.smarttax.entity.Customer;
import com.smarttax.repository.CustomerRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

// [이슈해결] 거래처 등록 전 중복·국세청 사업자 유효성 확인, 조회·수정·삭제를 담당하는 서비스 계층
@Service
@RequiredArgsConstructor

public class CustomerService {
    // 거래처 장부(저장소)에 접근해 조회·저장·삭제를 맡는 연결 창구
    private final CustomerRepository customerRepository;
    // 국세청 조회 창구로 사업자등록번호의 실제 등록 여부를 확인하는 도우미
    private final NtsApiService ntsApiService;

    // [이슈해결] 고객 사업자번호 중복 및 국세청 등록 여부 확인 — 이미 저장된 번호면 중복으로 바로 돌려보내고, 새 번호면 국세청 조회 결과로 미등록 사업자를 걸러 냄
    public boolean checkBusinessNumber(String businessNumber) {
        if (customerRepository.existsByBusinessNumber(businessNumber)) {
            return true;
        }
        NtsBusinessResponseDto ntsResponse = ntsApiService.checkBusinessNumber(businessNumber);
        String taxType = ntsResponse.getData().get(0).getTax_type();

        if (taxType.contains("등록되지 않은")){
            throw new IllegalArgumentException("국세청에 등록되지 않은 사업자등록번호입니다."
            );
    }
    return false;
}

    // [이슈해결] 거래처 신규 저장 — 사업자등록번호가 비어 있지 않은지 먼저 막고, 국세청에 실제 등록된 사업자인지 확인한 뒤 장부에 저장함
    public Customer saveCustomer (Customer customer) {
        if (customer.getBusinessNumber() == null || customer.getBusinessNumber().isBlank()) {
            throw new IllegalArgumentException("사업자등록번호는 필수입니다.");
        }
        NtsBusinessResponseDto ntsResponse = ntsApiService.checkBusinessNumber(customer.getBusinessNumber());
        String taxType = ntsResponse.getData().get(0).getTax_type();
        if (taxType.contains("등록되지 않은")) {
            throw new IllegalArgumentException("국세청에 등록되지 않은 사업자등록번호 입니다. 확인 후 다시 시도해주세요.");
        }
    return customerRepository.save(customer);
    }




    // 거래처 상호명으로 일치하는 거래처 목록을 찾아 돌려줌
    public List<Customer> findByCompanyName(String companyName) {
        return customerRepository.findByCompanyName(companyName);
    }

    // [이슈해결] 거래처 전체 목록을 페이지 단위(개수·순서 기준)로 나누어 조회해 화면 부하를 줄임
   public  Page<Customer> findAllCustomer(Pageable pageable) {
        return customerRepository.findAll(pageable);
   }
    // [이슈해결] 고유 번호로 거래처 한 건을 찾고, 해당 거래처가 없으면 안내 예외를 던져 빈 값으로 이어지는 오류를 막음
    public  Customer findCustomerById(Long id) {
        return customerRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("거래처를 찾을 수 없습니다."));
    }
    // [이슈해결] 기존 거래처 정보를 먼저 불러온 뒤 상호·대표자·사업자번호·연락처·주소·이메일·담당자 항목을 새 값으로 덮어써 저장함
    public Customer updateCustomer(
            Long id,
            Customer customer
    ) {Customer existingCustomer = findCustomerById(id);
        existingCustomer.setCompanyName(customer.getCompanyName());
        existingCustomer.setCeoName(customer.getCeoName());

        existingCustomer.setBusinessNumber(customer.getBusinessNumber());

        existingCustomer.setPhone(customer.getPhone());

        existingCustomer.setAddress(customer.getAddress());

        existingCustomer.setEmail(customer.getEmail());
        existingCustomer.setManagerName(customer.getManagerName());

        return customerRepository.save(existingCustomer);


    }
    // 고유 번호로 거래처 한 건을 장부에서 지움
    public void deleteCustomer(Long id) {
        customerRepository.deleteById(id);
    }

}
