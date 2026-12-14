package com.smarttax.controller;

import com.smarttax.entity.Product;
import com.smarttax.service.ProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

// 세금계산서에 들어가는 품목(상품) 요청을 받는 창구(`/api/products` 주소 담당)
@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
public class InvoiceItemController {

    private final ProductService productService;

    // 특정 세금계산서에 품목 한 줄 추가 저장할 때
    @PostMapping("/invoice/{invoiceId}")
    public Product saveProduct(
            @PathVariable Long invoiceId,
            @RequestBody Product product
    ) {

        return productService.saveProduct(invoiceId, product);
    }

    // 전체 품목 목록 꺼내 줄 때
    @GetMapping
    public List<Product> findAllProducts() {

        return productService.findAllProducts();
    }

    // 품목 한 건 상세 꺼내 줄 때
    @GetMapping("/{id}")
    public Product findProductById(@PathVariable Long id) {

        return productService.findProductById(id);
    }

    // 품목 내용 수정할 때
    @PutMapping("/{id}")
    public Product updateProduct(
            @PathVariable Long id,
            @RequestBody Product product
    ) {

        return productService.updateProduct(id, product);
    }

    // 품목 한 줄 삭제할 때
    @DeleteMapping("/{id}")
    public void deleteProduct(@PathVariable Long id) {

        productService.deleteProduct(id);
    }
}
