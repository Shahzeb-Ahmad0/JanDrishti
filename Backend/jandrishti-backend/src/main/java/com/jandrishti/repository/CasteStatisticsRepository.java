package com.jandrishti.repository;

import com.jandrishti.entity.CasteStatistics;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CasteStatisticsRepository extends JpaRepository<CasteStatistics, Long> {
    List<CasteStatistics> findAllByRegion_CensusYear_Year(Integer year);
}
