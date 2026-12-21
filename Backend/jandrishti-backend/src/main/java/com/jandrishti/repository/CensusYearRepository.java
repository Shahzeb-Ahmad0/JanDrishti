package com.jandrishti.repository;

import com.jandrishti.entity.CensusYear;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface CensusYearRepository extends JpaRepository<CensusYear, Long> {
    Optional<CensusYear> findByYear(Integer year);
}
