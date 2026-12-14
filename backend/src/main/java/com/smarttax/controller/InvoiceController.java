package com.smarttax.controller;

import com.smarttax.dto.InvoiceRequestDto;
import com.smarttax.entity.Invoice;
import com.smarttax.repository.InvoiceRepository;
import com.smarttax.repository.VatRepository;
import com.smarttax.service.InvoiceService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.PageRequest;
import java.time.LocalDate;
import java.util.List;

// 세금계산서 관련 요청을 받는 창구(`/api/invoices` 주소 담당)
@RestController
@RequestMapping("/api/invoices")
@RequiredArgsConstructor
public class InvoiceController {

    private final InvoiceService invoiceService;

    // [이슈해결] 세금계산서 저장할 때 이미 있는 번호면 막고 안내 문구 돌려줌
    @PostMapping
    public ResponseEntity<?> saveInvoice(@RequestBody InvoiceRequestDto dto) {

        try {
            return ResponseEntity.ok(invoiceService.saveInvoice(dto));

        } catch (RuntimeException e) {
            return ResponseEntity
                    .badRequest()
                    .body("이미 등록된 세금계산서 번호입니다.");
        }
    }

    // 전체 세금계산서 목록 꺼내 줄 때
    @GetMapping
    public List<Invoice> findAllInvoices() {
        return invoiceService.findAllInvoices();
    }

    // [이슈해결] 세금계산서 페이지 단위로 꺼내 줄 때 (기본 10개씩, 발행일 최신순으로 정렬)
    @GetMapping("/page")
    public Page<Invoice> findAllInvoicesPage(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        Pageable pageable = PageRequest.of(
                page,
                size,
                Sort.by(Sort.Direction.DESC, "issueDate"));
        return invoiceService.findAllInvoices(pageable);
    }

    // 세금계산서 한 건 상세 꺼내 줄 때
    @GetMapping("/{id}")
    public Invoice findInvoiceById(
            @PathVariable Long id
    ) {
        return invoiceService.findInvoiceById(id);
    }

    // 세금계산서 수정할 때
    @PutMapping("/{id}")
    public Invoice updateInvoice(
            @PathVariable Long id,
            @RequestBody Invoice invoice
    ) {
        return invoiceService.updateInvoice(id, invoice);
    }

    // 공급자 이름으로 찾을 때
    @GetMapping("/search")
    public List<Invoice> findBySupplierName(
            @RequestParam String supplierName
    ) {
        return invoiceService.findBySupplierName(supplierName);
    }

    // 거래처 이름으로 찾을 때
    @GetMapping("/search/customer")
    public List<Invoice> findByCustomerName(
            @RequestParam String customerName
    ) {
        return invoiceService.findByCustomerName(customerName);
    }

    // 발행일로 찾을 때
    @GetMapping("/search/issue-date")
    public List<Invoice> findByIssueDate(
            @RequestParam LocalDate issueDate
    ) {
        return invoiceService.findByIssueDate(issueDate);
    }

    // [이슈해결] 세금계산서 삭제할 때 (연결된 부가세도 같이 지워지게 처리됨)
    @DeleteMapping("/{id}")
    public void deleteInvoice(
            @PathVariable Long id
    ) {
        invoiceService.deleteInvoice(id);
    }

    // 상태로 찾을 때
    @GetMapping("/search/{status}")
    public List<Invoice> findByStatus(
            @PathVariable String status
    ) {
        return invoiceService.findByStatus(status);
    }

    // 시작일부터 끝일까지 기간으로 찾을 때
    @GetMapping("/search/period")
    public List<Invoice> findByIssueDateBetween(
            @RequestParam LocalDate startDate,
            @RequestParam LocalDate endDate
    ) {
        return invoiceService.findByIssueDateBetween(startDate, endDate);
    }
}