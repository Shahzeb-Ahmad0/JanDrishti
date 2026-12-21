package com.jandrishti.repository;

import com.jandrishti.entity.CensusRelease;
import com.jandrishti.enums.DatasetCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface CensusReleaseRepository extends JpaRepository<CensusRelease, Long> {
    List<CensusRelease> findAllByCensusYear_Year(Integer year);
    Optional<CensusRelease> findByCensusYear_YearAndCategoryAndSourceUrl(Integer year, DatasetCategory category, String sourceUrl);
}
