package com.erp.finance.domain;

import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.annotation.Id;
import java.math.BigDecimal;

@Document(collection = "budget_lines")
public class BudgetLine {
    
    @Id
    private String id;
    
    private Budget budget;
    private String accountId;
    private BigDecimal amount;
    private String notes;
    private LineType lineType;
    
    public enum LineType {
        REVENUE,
        EXPENSE,
        ASSET,
        LIABILITY,
        EQUITY
    }
    
    public BudgetLine() {
        this.amount = BigDecimal.ZERO;
    }
    
    // Getters and Setters
    public String getId() {
        return id;
    }
    
    public void setId(String id) {
        this.id = id;
    }
    
    public Budget getBudget() {
        return budget;
    }
    
    public void setBudget(Budget budget) {
        this.budget = budget;
    }
    
    public String getAccountId() {
        return accountId;
    }
    
    public void setAccountId(String accountId) {
        this.accountId = accountId;
    }
    
    public BigDecimal getAmount() {
        return amount;
    }
    
    public void setAmount(BigDecimal amount) {
        this.amount = amount;
    }
    
    public String getNotes() {
        return notes;
    }
    
    public void setNotes(String notes) {
        this.notes = notes;
    }
    
    public LineType getLineType() {
        return lineType;
    }
    
    public void setLineType(LineType lineType) {
        this.lineType = lineType;
    }
}
