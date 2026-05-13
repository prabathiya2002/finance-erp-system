package com.erp.finance.repository;

import com.erp.finance.domain.CompanySettings;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CompanySettingsRepository extends MongoRepository<CompanySettings, String> {
    // Only one company settings record should exist
    // The first record will be the active company settings
}
