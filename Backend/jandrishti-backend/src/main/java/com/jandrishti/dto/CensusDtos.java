package com.jandrishti.dto;

import com.jandrishti.enums.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Map;

public final class CensusDtos {
    private CensusDtos() {}

    public record Year(Integer year, CensusStatus status) {}
    public record Group(String name, Long population, Long male, Long female,
                        BigDecimal percentage, Long basePopulation, String sourceUrl) {}
    public record Literacy(BigDecimal overall, BigDecimal male, BigDecimal female) {}
    public record EducationRow(String name, String currentName, BigDecimal overall, BigDecimal male, BigDecimal female) {}
    public record Education(Literacy allIndia, List<EducationRow> states, Map<String, List<EducationRow>> districts) {}
    public record Region(Long id, int year, String code, String name, String currentName, RegionType type,
                         String parentCode, String stateName, String coverageNote,
                         Long population, Long male, Long female, Long ruralPopulation, Long urbanPopulation,
                         BigDecimal ruralPercentage, BigDecimal urbanPercentage,
                         BigDecimal literacy, BigDecimal maleLiteracy, BigDecimal femaleLiteracy,
                         Integer sexRatio, Integer populationDensity, BigDecimal populationGrowth,
                         List<Group> religions, List<Group> castes, Map<String, String> sources) {}
    public record Overview(Long population, Long male, Long female, Long ruralPopulation, Long urbanPopulation,
                           BigDecimal ruralPercentage, BigDecimal urbanPercentage, Integer sexRatio,
                           Integer populationDensity, BigDecimal populationGrowth, String previousYear,
                           Literacy literacy, List<Group> religions, List<Group> castes,
                           String coverageNote, Map<String, String> sources) {}
    public record Dashboard(int year, CensusStatus status, List<String> regions,
                            Map<String, Overview> overview, List<Region> states,
                            Map<String, List<Region>> districts,
                            Map<String, List<Group>> religions, Map<String, List<Group>> castes,
                            Education education) {}
    public record HistoryRow(int year, CensusStatus status, Region data) {}
    public record Comparison(Region first, Region second, String note) {}
    public record Tracker(int id, String category, String description, String status,
                          String publishedDate, Instant lastUpdated, String sourceUrl, String note) {}
    public record Release(String category, String sourceUrl, String title, Instant discoveredAt,
                          Instant importedAt, String note, String checksum) {}
}
