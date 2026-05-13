package com.erp.finance.domain;

import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.annotation.Id;
import java.math.BigDecimal;
import java.time.LocalDate;

@Document(collection = "fixed_assets")
public class FixedAsset {
    
    @Id
    private String id;
    
    private String assetName;
    private String assetCode;
    private AssetCategory category;
    private LocalDate purchaseDate;
    private BigDecimal purchaseCost;
    private BigDecimal salvageValue = BigDecimal.ZERO;
    private Integer usefulLifeYears;
    private DepreciationMethod depreciationMethod;
    private BigDecimal accumulatedDepreciation = BigDecimal.ZERO;
    private AssetStatus status = AssetStatus.ACTIVE;
    private LocalDate disposalDate;
    private BigDecimal disposalAmount;
    private String location;
    private String description;
    private String accountId;  // Link to GL account
    
    public enum AssetCategory {
        BUILDING,
        EQUIPMENT,
        FURNITURE,
        VEHICLE,
        COMPUTER,
        LAND,
        MACHINERY,
        OTHER
    }
    
    public enum DepreciationMethod {
        STRAIGHT_LINE,
        DECLINING_BALANCE,
        UNITS_OF_PRODUCTION
    }
    
    public enum AssetStatus {
        ACTIVE,
        DISPOSED,
        FULLY_DEPRECIATED
    }

    // Getters and Setters
    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getAssetName() {
        return assetName;
    }

    public void setAssetName(String assetName) {
        this.assetName = assetName;
    }

    public String getAssetCode() {
        return assetCode;
    }

    public void setAssetCode(String assetCode) {
        this.assetCode = assetCode;
    }

    public AssetCategory getCategory() {
        return category;
    }

    public void setCategory(AssetCategory category) {
        this.category = category;
    }

    public LocalDate getPurchaseDate() {
        return purchaseDate;
    }

    public void setPurchaseDate(LocalDate purchaseDate) {
        this.purchaseDate = purchaseDate;
    }

    public BigDecimal getPurchaseCost() {
        return purchaseCost;
    }

    public void setPurchaseCost(BigDecimal purchaseCost) {
        this.purchaseCost = purchaseCost;
    }

    public BigDecimal getSalvageValue() {
        return salvageValue;
    }

    public void setSalvageValue(BigDecimal salvageValue) {
        this.salvageValue = salvageValue;
    }

    public Integer getUsefulLifeYears() {
        return usefulLifeYears;
    }

    public void setUsefulLifeYears(Integer usefulLifeYears) {
        this.usefulLifeYears = usefulLifeYears;
    }

    public DepreciationMethod getDepreciationMethod() {
        return depreciationMethod;
    }

    public void setDepreciationMethod(DepreciationMethod depreciationMethod) {
        this.depreciationMethod = depreciationMethod;
    }

    public BigDecimal getAccumulatedDepreciation() {
        return accumulatedDepreciation;
    }

    public void setAccumulatedDepreciation(BigDecimal accumulatedDepreciation) {
        this.accumulatedDepreciation = accumulatedDepreciation;
    }

    public AssetStatus getStatus() {
        return status;
    }

    public void setStatus(AssetStatus status) {
        this.status = status;
    }

    public LocalDate getDisposalDate() {
        return disposalDate;
    }

    public void setDisposalDate(LocalDate disposalDate) {
        this.disposalDate = disposalDate;
    }

    public BigDecimal getDisposalAmount() {
        return disposalAmount;
    }

    public void setDisposalAmount(BigDecimal disposalAmount) {
        this.disposalAmount = disposalAmount;
    }

    public String getLocation() {
        return location;
    }

    public void setLocation(String location) {
        this.location = location;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getAccountId() {
        return accountId;
    }

    public void setAccountId(String accountId) {
        this.accountId = accountId;
    }
}
