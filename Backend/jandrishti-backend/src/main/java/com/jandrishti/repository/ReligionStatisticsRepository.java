package com.jandrishti.repository;

import com.jandrishti.entity.ReligionStatistics;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ReligionStatisticsRepository extends JpaRepository<ReligionStatistics, Long> {
    List<ReligionStatistics> findAllByRegion_CensusYear_Year(Integer year);
}
