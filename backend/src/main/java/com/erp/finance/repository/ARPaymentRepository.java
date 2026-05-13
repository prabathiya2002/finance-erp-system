package com.erp.finance.repository;

import com.erp.finance.domain.ARPayment;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ARPaymentRepository extends MongoRepository<ARPayment, String> {
    List<ARPayment> findByInvoiceId(String invoiceId);
}
