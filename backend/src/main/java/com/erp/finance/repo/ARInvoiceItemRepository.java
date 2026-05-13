package com.erp.finance.repo;

import com.erp.finance.domain.ARInvoiceItem;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ARInvoiceItemRepository extends MongoRepository<ARInvoiceItem, String> {
    List<ARInvoiceItem> findByInvoiceId(String invoiceId);
    void deleteByInvoiceId(String invoiceId);
}
