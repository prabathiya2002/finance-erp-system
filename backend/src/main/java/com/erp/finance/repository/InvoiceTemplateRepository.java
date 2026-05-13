package com.erp.finance.repository;

import com.erp.finance.domain.InvoiceTemplate;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface InvoiceTemplateRepository extends MongoRepository<InvoiceTemplate, String> {
    
    List<InvoiceTemplate> findByTemplateType(InvoiceTemplate.TemplateType templateType);
    
    Optional<InvoiceTemplate> findByTemplateTypeAndIsDefaultTrue(InvoiceTemplate.TemplateType templateType);
    
    List<InvoiceTemplate> findByIsActiveTrue();
}
