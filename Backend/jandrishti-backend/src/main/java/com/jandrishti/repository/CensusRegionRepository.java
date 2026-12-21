package com.jandrishti.repository;

import com.jandrishti.entity.CensusRegion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.EntityGraph;
import java.util.List;

public interface CensusRegionRepository extends JpaRepository<CensusRegion, Long> {
    @EntityGraph(attributePaths = {"parent", "censusYear"})
    List<CensusRegion> findAllByCensusYear_YearOrderByNameAsc(Integer year);
}
