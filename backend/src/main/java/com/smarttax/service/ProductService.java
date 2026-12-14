package com.smarttax.service;

import com.smarttax.entity.Invoice;
import com.smarttax.entity.Product;
import com.smarttax.repository.InvoiceRepository;
import com.smarttax.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

// [이슈해결] 세금계산서에 딸린 개별 품목 줄을 추가·조회·수정·삭제하는 서비스 계층
@Service
@RequiredArgsConstructor
public class ProductService {

    // 품목 장부(저장소)에 접근해 품목 저장·조회·수정·삭제를 처리하는 연결 창구
    private final ProductRepository productRepository;
    // 품목이 소속될 부모 세금계산서를 확인하기 위한 저장소 창구
    private final InvoiceRepository invoiceRepository;

    // [이슈해결] 품목 저장 시 대상 세금계산서가 실제 존재하는지 먼저 확인(없으면 예외 처리)하고, 품목에 부모 세금계산서를 연결한 뒤 저장해 외래키 누락을 막음
    public Product saveProduct(Long invoiceId, Product product) {

        Invoice invoice = invoiceRepository.findById(invoiceId)
                .orElseThrow(() -> new RuntimeException("세금계산서를 찾을 수 없습니다."));

        product.setInvoice(invoice);

        return productRepository.save(product);
    }

    // 등록된 전체 품목 목록을 한꺼번에 조회함
    public List<Product> findAllProducts() {

        return productRepository.findAll();
    }

    // [이슈해결] 고유 번호로 품목 한 건을 찾고, 해당 품목이 없으면 안내 예외를 던져 빈 값으로 이어지는 오류를 막음
    public Product findProductById(Long id) {

        return productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("품목을 찾을 수 없습니다."));
    }

    // [이슈해결] 기존 품목 정보를 먼저 불러온 뒤 품목명·수량·단가·공급가액·세액을 새 값으로 덮어써 저장함 (부모 세금계산서 연결은 그대로 유지)
    public Product updateProduct(Long id, Product product) {

        Product existingProduct = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("품목을 찾을 수 없습니다."));

        existingProduct.setProductName(product.getProductName());
        existingProduct.setQuantity(product.getQuantity());
        existingProduct.setUnitPrice(product.getUnitPrice());
        existingProduct.setSupplyAmount(product.getSupplyAmount());
        existingProduct.setTaxAmount(product.getTaxAmount());

        return productRepository.save(existingProduct);
    }

    // 고유 번호로 품목 한 건을 장부에서 지움
    public void deleteProduct(Long id) {

        productRepository.deleteById(id);
    }
}
