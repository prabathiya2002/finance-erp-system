package com.erp.finance.repository;

import com.erp.finance.domain.ARInvoice;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ARInvoiceRepository extends MongoRepository<ARInvoice, String> {
    List<ARInvoice> findByCustomerId(String customerId);
    boolean existsByInvoiceNumber(String invoiceNumber);
}
