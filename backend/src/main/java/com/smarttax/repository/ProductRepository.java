package com.smarttax.repository;

import com.smarttax.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;

// [이슈해결] 세금계산서 품목 장부에서 개별 품목 줄을 저장·조회·삭제할 수 있게 기본 저장소 기능을 물려받는 연결 통로 (대부분 세금계산서와 함께 연쇄 처리됨)
public interface ProductRepository extends JpaRepository<Product, Long> {

}
