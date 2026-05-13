package com.erp.finance.repository;

import com.erp.finance.domain.APPayment;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface APPaymentRepository extends MongoRepository<APPayment, String> {
    List<APPayment> findByInvoiceId(String invoiceId);
}
