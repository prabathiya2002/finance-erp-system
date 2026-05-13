package com.erp.finance.repository;

import com.erp.finance.domain.Budget;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface BudgetRepository extends MongoRepository<Budget, String> {
    
    List<Budget> findByFiscalYear(Integer fiscalYear);
    
    List<Budget> findByStatus(Budget.BudgetStatus status);
    
    List<Budget> findByFiscalYearAndStatus(Integer fiscalYear, Budget.BudgetStatus status);
    
    List<Budget> findByType(Budget.BudgetType type);
    
    List<Budget> findByStartDateLessThanEqualAndEndDateGreaterThanEqual(LocalDate date1, LocalDate date2);
}
