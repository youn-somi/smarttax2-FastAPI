package com.smarttax.repository;

import com.smarttax.entity.Customer;
import org.apache.catalina.LifecycleState;
import org.hibernate.validator.constraints.ScriptAssert;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

// [이슈해결] 거래처 장부에서 조건별 검색과 사업자번호 중복 확인을 처리할 수 있게 기본 저장소 기능을 물려받는 연결 통로
public interface CustomerRepository extends JpaRepository<Customer, Long> {
    // [이슈해결] 거래처 상호명으로 일치하는 거래처 목록을 찾아 냄 (동명이인·동일 상호가 있을 수 있어 목록 형태로 반환)
    List<Customer> findByCompanyName(String companyName);
    // 거래처 연락처로 일치하는 거래처 목록을 찾아 냄
    List<Customer> findByPhone(String phone);
    // 대표자 이름으로 일치하는 거래처 목록을 찾아 냄
    List<Customer> findByCeoName(String ceoName);
    // 거래처 주소로 일치하는 거래처 목록을 찾아 냄
    List<Customer> findByAddress(String address);
    // [이슈해결] 이미 등록된 사업자등록번호인지 미리 확인해 중복 거래처 등록을 막는 검사 기능
    boolean existsByBusinessNumber(String businessNumber);
}
