package com.jandrishti.repository;

import com.jandrishti.entity.CensusStatistics;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CensusStatisticsRepository extends JpaRepository<CensusStatistics, Long> {
    List<CensusStatistics> findAllByRegion_CensusYear_Year(Integer year);
}
