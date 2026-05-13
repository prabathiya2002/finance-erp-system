package com.erp.finance.repository;

import com.erp.finance.domain.Account;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface AccountRepository extends MongoRepository<Account, String> {
    boolean existsByCode(String code);
    Account findByCode(String code);
}
