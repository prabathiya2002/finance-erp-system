package com.erp.finance.domain;

import com.fasterxml.jackson.annotation.JsonIgnore;
import org.springframework.data.annotation.Transient;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.annotation.Id;
import java.math.BigDecimal;

@Document(collection = "journal_lines")
public class JournalLine {
    @Id
    private String id;

    @Transient
    @JsonIgnore
    private JournalEntry journal;

    private String accountId;
    private BigDecimal debit = BigDecimal.ZERO;
    private BigDecimal credit = BigDecimal.ZERO;

    private String description;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public JournalEntry getJournal() { return journal; }
    public void setJournal(JournalEntry journal) { this.journal = journal; }

    public String getAccountId() { return accountId; }
    public void setAccountId(String accountId) { this.accountId = accountId; }

    public BigDecimal getDebit() { return debit; }
    public void setDebit(BigDecimal debit) { this.debit = debit; }

    public BigDecimal getCredit() { return credit; }
    public void setCredit(BigDecimal credit) { this.credit = credit; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
}
