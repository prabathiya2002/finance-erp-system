package com.erp.finance.repository;

import com.erp.finance.domain.APInvoice;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface APInvoiceRepository extends MongoRepository<APInvoice, String> {
    List<APInvoice> findByVendorId(String vendorId);
    boolean existsByInvoiceNumber(String invoiceNumber);
}
