package com.jandrishti.importer;

import com.jandrishti.enums.DatasetCategory;
import com.jandrishti.enums.RegionType;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

public final class ImportRows {
    private ImportRows() {}
    public record RegionRow(int year, String code, String parent, RegionType type, String name,
                            String currentName, String coverageNote, Long population, Long male, Long female,
                            Long rural, Long urban, BigDecimal literacy, BigDecimal maleLiteracy, BigDecimal femaleLiteracy,
                            Integer sexRatio, Integer density, BigDecimal growth,
                            String populationSource, String literacySource, String densitySource, String growthSource) {}
    public record GroupRow(int year, String code, DatasetCategory category, String name, Long population, Long male,
                           Long female, Long denominator, String source) {}
    public record Source(String title, String sha256) {}
    public record Batch(List<RegionRow> regions, List<GroupRow> groups, Map<String, Source> sources) {}
}
