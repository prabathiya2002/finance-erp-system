package com.erp.finance.repository;

import com.erp.finance.domain.FixedAsset;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FixedAssetRepository extends MongoRepository<FixedAsset, String> {
    List<FixedAsset> findByStatus(FixedAsset.AssetStatus status);
    List<FixedAsset> findByCategory(FixedAsset.AssetCategory category);
}
