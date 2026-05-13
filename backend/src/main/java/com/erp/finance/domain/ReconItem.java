package com.erp.finance.domain;

import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.annotation.Id;
import java.math.BigDecimal;
import java.time.LocalDate;

@Document(collection = "recon_items")
public class ReconItem {
    @Id
    private String id;

    private LocalDate date;
    private BigDecimal amount;
    private String reference;
    private ReconStatus status = ReconStatus.UNMATCHED;
    private String matchedJournalId;
    private String matchedJournalLineId;
    private BigDecimal variance = BigDecimal.ZERO;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public LocalDate getDate() { return date; }
    public void setDate(LocalDate date) { this.date = date; }
    public BigDecimal getAmount() { return amount; }
    public void setAmount(BigDecimal amount) { this.amount = amount; }
    public String getReference() { return reference; }
    public void setReference(String reference) { this.reference = reference; }
    public ReconStatus getStatus() { return status; }
    public void setStatus(ReconStatus status) { this.status = status; }
    public String getMatchedJournalId() { return matchedJournalId; }
    public void setMatchedJournalId(String matchedJournalId) { this.matchedJournalId = matchedJournalId; }
    public String getMatchedJournalLineId() { return matchedJournalLineId; }
    public void setMatchedJournalLineId(String matchedJournalLineId) { this.matchedJournalLineId = matchedJournalLineId; }
    public BigDecimal getVariance() { return variance; }
    public void setVariance(BigDecimal variance) { this.variance = variance; }
}
