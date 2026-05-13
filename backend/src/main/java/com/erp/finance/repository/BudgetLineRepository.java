package com.erp.finance.repository;

import com.erp.finance.domain.BudgetLine;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BudgetLineRepository extends MongoRepository<BudgetLine, String> {
    
    List<BudgetLine> findByBudgetId(String budgetId);
    
    List<BudgetLine> findByAccountId(String accountId);
}
