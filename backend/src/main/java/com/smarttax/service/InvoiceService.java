package com.smarttax.service;

import com.smarttax.dto.InvoiceRequestDto;
import com.smarttax.entity.Invoice;
import com.smarttax.entity.Product;
import com.smarttax.entity.Vat;
import com.smarttax.repository.InvoiceRepository;
import com.smarttax.repository.ProductRepository;
import com.smarttax.repository.VatRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

// [이슈해결] 세금계산서와 딸린 품목·부가세 연동, 조건 검색, 분기 합계 조회를 한 묶음으로 처리하는 서비스 계층
@Service
@RequiredArgsConstructor
public class InvoiceService {

    // 세금계산서 장부(저장소)에 접근해 조회·저장·삭제를 맡는 연결 창구
    private final InvoiceRepository invoiceRepository;
    // 세금계산서 저장·삭제 시 연결된 부가세 내역을 함께 맞추기 위한 저장소 창구
    private final VatRepository vatRepository;

    // 세금계산서 번호가 이미 장부에 있는지 확인해 중복 여부를 돌려줌 (파라미터명에 오타 `invoiceNumbere`가 있음)
    public boolean checkInvoiceNumber(String invoiceNumbere) {
        return invoiceRepository.existsByInvoiceNumber(invoiceNumbere);
    }

    // [이슈해결] 세금계산서 + 품목 + 부가세 내역 저장 — 번호 중복을 먼저 막고, 각 품목에 부모 계산서를 연결한 뒤 발행일 기준으로 연도·분기를 계산해 부가세 내역까지 한 번에 묶어 저장함
    @Transactional
    public Invoice saveInvoice(InvoiceRequestDto dto) {

        Invoice invoice = new Invoice();
        if (invoiceRepository.existsByInvoiceNumber(dto.getInvoiceNumber())) {
            throw new RuntimeException("이미 등록된 세금계산서 번호입니다.");
        }

        invoice.setInvoiceNumber(dto.getInvoiceNumber());
        invoice.setIssueDate(dto.getIssueDate());
        invoice.setSupplierName(dto.getSupplierName());
        invoice.setCustomerName(dto.getCustomerName());
        invoice.setTotalAmount(dto.getTotalAmount());
        invoice.setTaxAmount(dto.getTaxAmount());
        invoice.setSupplyAmount(dto.getSupplyAmount());
        invoice.setStatus(dto.getStatus());
        invoice.setMemo(dto.getMemo());
        invoice.setInvoiceType(dto.getInvoiceType());

        // [이슈해결] 품목마다 소속 세금계산서 참조를 채워 넣어 저장 시 외래키 연결이 누락되지 않게 함
        for (Product product : dto.getProducts()) {
            product.setInvoice(invoice);
        }

        invoice.setProducts(dto.getProducts());

        LocalDate issueDate = dto.getIssueDate();

        // 발행 월(1~12월)을 1~4분기로 환산 (1~3월=1분기, 4~6월=2분기, 7~9월=3분기, 10~12월=4분기)
        int year = issueDate.getYear();
        int quarter = (issueDate.getMonthValue() - 1) / 3+1;

        // [이슈해결] 부가세 장부 기록 생성 (현재 기준금액에 공급가액, 부가세액 인자에 합계금액이 들어가 있으므로 실제 합산·신고 기준과 맞는지 점검 필요)
        Vat vat = new Vat (
                year,
                quarter,
                dto.getSupplyAmount(),
                dto.getTotalAmount(),
                LocalDateTime.now()

        );

        Invoice savedInvoice = invoiceRepository.save(invoice);
        vat.setInvoice(savedInvoice);
        vatRepository.save(vat);
        return savedInvoice;



    }


    // 등록된 전체 세금계산서 목록을 조회함
    public List<Invoice> findAllInvoices() {
        return invoiceRepository.findAll();
    }
    // [이슈해결] 세금계산서 목록을 페이지 단위로 나누어 조회해 화면 로딩 속도와 메모리 부담을 줄임
    public  Page<Invoice> findAllInvoices(Pageable pageable) {
        return invoiceRepository.findAll(pageable);
    }
    // [이슈해결] 고유 번호로 세금계산서 한 건을 찾고, 없으면 안내 예외를 던져 빈 값으로 인한 후속 오류를 막음
    public Invoice findInvoiceById(Long id) {

        return invoiceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("세금계산서를 찾을 수 없습니다."));
    }


    // [이슈해결] 기존 세금계산서 내용을 새 값으로 갱신하고, 기존 품목 목록을 비운 뒤 새 품목에 부모 계산서를 다시 연결해 빠진 품목이 남지 않게 정리함
    @Transactional
    public Invoice updateInvoice(Long id, Invoice invoice) {

        Invoice findInvoice = invoiceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("세금계산서를 찾을 수 없습니다."));

        findInvoice.setInvoiceNumber(invoice.getInvoiceNumber());
        findInvoice.setIssueDate(invoice.getIssueDate());
        findInvoice.setSupplierName(invoice.getSupplierName());
        findInvoice.setCustomerName(invoice.getCustomerName());
        findInvoice.setTotalAmount(invoice.getTotalAmount());
        findInvoice.setTaxAmount(invoice.getTaxAmount());
        findInvoice.setSupplyAmount(invoice.getSupplyAmount());
        findInvoice.setStatus(invoice.getStatus());
        findInvoice.setMemo(invoice.getMemo());
        findInvoice.setInvoiceType(invoice.getInvoiceType());

        if (invoice.getProducts() != null) {

            // 기존 품목을 먼저 비워 수정된 목록에 없는 항목이 남지 않게 함 (고아 객체 정리와 연계)
            findInvoice.getProducts().clear();

            for (Product product : invoice.getProducts()) {
                product.setInvoice(findInvoice);
                findInvoice.getProducts().add(product);
            }
        }

        return findInvoice;
    }


    // [이슈해결] 세금계산서를 지우기 전에 연결된 부가세 내역부터 먼저 지워 외래키 충돌이나 찌꺼기 데이터가 남지 않게 함
    @Transactional
    public void deleteInvoice(Long id) {

        vatRepository.deleteByInvoice_id(id);
        invoiceRepository.deleteById(id);
    }


    // 공급자 이름으로 일치하는 세금계산서 목록을 조회함
    public List<Invoice> findBySupplierName(String supplierName) {
        return invoiceRepository.findBysupplierName(supplierName);
    }


    // 구매자(거래처) 이름으로 일치하는 세금계산서 목록을 조회함
    public List<Invoice> findByCustomerName(String customerName) {
        return invoiceRepository.findByCustomerName(customerName);
    }


    // 발행 날짜로 일치하는 세금계산서 목록을 조회함
    public List<Invoice> findByIssueDate(LocalDate issueDate) {
        return invoiceRepository.findByIssueDate(issueDate);
    }


    // 처리·발행 상태로 일치하는 세금계산서 목록을 조회함
    public List<Invoice> findByStatus(String status) {
        return invoiceRepository.findBystatus(status);
    }


    // 시작일과 종료일 사이의 기간에 발행된 세금계산서 목록을 조회함
    public List<Invoice> findByIssueDateBetween(
            LocalDate startDate,
            LocalDate endDate
    ) {
        return invoiceRepository.findByIssueDateBetween(startDate, endDate);
    }


    // 최소 금액과 최대 금액 사이의 합계 금액을 가진 세금계산서 목록을 조회함
    public List<Invoice> findByTotalAmountBetween(
            Integer minAmount,
            Integer maxAmount
    ) {
        return invoiceRepository.findByTotalAmountBetween(
                minAmount,
                maxAmount
        );
    }
    // [이슈해결] 선택한 연도와 분기(1~4분기)의 시작일·종료일을 계산해 해당 기간 세금계산서의 총합계 금액을 구함 (1~3분기 외 값은 4분기로 처리됨)
    public Long getQuarterAmount(int year, int quarter) {

        LocalDate startDate;
        LocalDate endDate;

        if (quarter == 1) {
            startDate = LocalDate.of(year, 1, 1);
            endDate = LocalDate.of(year, 3, 31);

        } else if (quarter == 2) {
            startDate = LocalDate.of(year, 4, 1);
            endDate = LocalDate.of(year, 6, 30);

        } else if (quarter == 3) {
            startDate = LocalDate.of(year, 7, 1);
            endDate = LocalDate.of(year, 9, 30);

        } else {
            startDate = LocalDate.of(year, 10, 1);
            endDate = LocalDate.of(year, 12, 31);
        }

        List<Invoice> invoiceList =
                invoiceRepository.findByIssueDateBetween(
                        startDate,
                        endDate
                );

        return invoiceList.stream()
                .mapToLong(Invoice::getTotalAmount)
                .sum();
    }
}
