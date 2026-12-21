package com.jandrishti.importer;

import com.jandrishti.entity.*;
import com.jandrishti.enums.*;
import com.jandrishti.repository.*;
import com.jandrishti.service.CensusService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.net.URI;
import java.time.Instant;
import java.util.*;
import java.util.stream.Collectors;
import static com.jandrishti.importer.ImportRows.*;

@Service
@RequiredArgsConstructor
public class ImportService {
    private final CensusYearRepository years;
    private final CensusRegionRepository regions;
    private final CensusStatisticsRepository statistics;
    private final ReligionStatisticsRepository religions;
    private final CasteStatisticsRepository castes;
    private final CensusReleaseRepository releases;

    public static boolean officialUrl(String value) {
        if (value == null) return false;
        try {
            URI uri = URI.create(value);
            return "https".equalsIgnoreCase(uri.getScheme()) && uri.getUserInfo() == null &&
                    (uri.getPort() == -1 || uri.getPort() == 443) &&
                    ("censusindia.gov.in".equalsIgnoreCase(uri.getHost()) || "www.censusindia.gov.in".equalsIgnoreCase(uri.getHost()) || "mospi.gov.in".equalsIgnoreCase(uri.getHost()));
        } catch (IllegalArgumentException e) {
            return false;
        }
    }

    @Transactional
    public void initializeYears() {
        for (int y : CensusService.SUPPORTED_YEARS) getYear(y);
    }

    private CensusYear getYear(int y) {
        CensusService.validateYear(y);
        return years.findByYear(y).orElseGet(() -> years.save(CensusYear.builder().year(y).build()));
    }

    @Transactional
    public void apply(Batch batch) {
        Set<Integer> yearSet = new TreeSet<>();
        batch.regions().forEach(r -> yearSet.add(r.year()));
        batch.groups().forEach(r -> yearSet.add(r.year()));
        for (int y : yearSet) applyYear(y, batch);
    }

    private void applyYear(int y, Batch batch) {
        CensusYear year = getYear(y);
        Map<String, CensusRegion> regionMap = regions.findAllByCensusYear_YearOrderByNameAsc(y).stream()
                .collect(Collectors.toMap(CensusRegion::getRegionCode, r -> r));
        Map<Long, CensusStatistics> statMap = statistics.findAllByRegion_CensusYear_Year(y).stream()
                .collect(Collectors.toMap(r -> r.getRegion().getId(), r -> r));
        Map<String, ReligionStatistics> relMap = religions.findAllByRegion_CensusYear_Year(y).stream()
                .collect(Collectors.toMap(r -> groupKey(r.getRegion().getId(), r.getName()), r -> r));
        Map<String, CasteStatistics> casteMap = castes.findAllByRegion_CensusYear_Year(y).stream()
                .collect(Collectors.toMap(r -> groupKey(r.getRegion().getId(), r.getName()), r -> r));
        Map<String, CensusRelease> sourceMap = releases.findAllByCensusYear_Year(y).stream()
                .collect(Collectors.toMap(r -> releaseKey(r.getCategory(), r.getSourceUrl()), r -> r));
        var input = batch.regions().stream().filter(r -> r.year() == y)
                .sorted(Comparator.comparingInt(r -> r.type() == RegionType.COUNTRY ? 0 : r.type() == RegionType.DISTRICT ? 2 : 1)).toList();
        Set<String> seen = new HashSet<>();
        for (RegionRow r : input) {
            validate(r);
            if (!seen.add(r.code())) throw new IllegalArgumentException("Duplicate region: " + r.code());
            CensusRegion region = regionMap.get(r.code());
            CensusRegion parent = r.parent() == null ? null : regionMap.get(r.parent());
            if ((r.type() == RegionType.COUNTRY && parent != null) ||
                (r.type() != RegionType.COUNTRY && (parent == null ||
                        (r.type() == RegionType.DISTRICT ? parent.getRegionType() == RegionType.DISTRICT || parent.getRegionType() == RegionType.COUNTRY :
                            parent.getRegionType() != RegionType.COUNTRY)))) {
                throw new IllegalArgumentException("Invalid parent for " + r.code());
            }
            if (region == null) {
                region = CensusRegion.builder().censusYear(year).regionCode(r.code()).name(r.name())
                        .regionType(r.type()).parent(parent).currentName(r.currentName()).coverageNote(r.coverageNote()).build();
                region = regions.save(region);
                regionMap.put(r.code(), region);
            } else if (region.getRegionType() != r.type() ||
                    !Objects.equals(region.getParent() == null ? null : region.getParent().getRegionCode(), r.parent())) {
                throw new IllegalArgumentException("Region hierarchy differs for " + r.code());
            }
            final CensusRegion savedRegion = region;
            CensusStatistics s = statMap.computeIfAbsent(region.getId(), id ->
                    CensusStatistics.builder().region(savedRegion).build());
            // A later partial release must not erase previously published fields.
            if (r.populationSource() != null && r.population() != null) {
                s.setTotalPopulation(r.population()); s.setMalePopulation(r.male()); s.setFemalePopulation(r.female());
                s.setRuralPopulation(r.rural()); s.setUrbanPopulation(r.urban()); s.setSexRatio(r.sexRatio());
                s.setPopulationSourceUrl(r.populationSource());
                if (r.coverageNote() != null) region.setCoverageNote(r.coverageNote());
                register(sourceMap, year, DatasetCategory.POPULATION, r.populationSource(), batch);
                if (r.rural() != null && r.urban() != null) register(sourceMap, year, DatasetCategory.RURAL_URBAN, r.populationSource(), batch);
                if (r.sexRatio() != null) register(sourceMap, year, DatasetCategory.SEX_RATIO, r.populationSource(), batch);
            }
            if (r.literacySource() != null && (r.literacy() != null || r.maleLiteracy() != null || r.femaleLiteracy() != null)) {
                s.setLiteracy(r.literacy()); s.setMaleLiteracy(r.maleLiteracy()); s.setFemaleLiteracy(r.femaleLiteracy());
                s.setLiteracySourceUrl(r.literacySource());
                register(sourceMap, year, DatasetCategory.EDUCATION, r.literacySource(), batch);
            }
            if (r.density() != null) {
                s.setPopulationDensity(r.density()); s.setDensitySourceUrl(r.densitySource());
                register(sourceMap, year, DatasetCategory.DENSITY, r.densitySource(), batch);
            }
            if (r.growth() != null) {
                s.setPopulationGrowth(r.growth()); s.setGrowthSourceUrl(r.growthSource());
                register(sourceMap, year, DatasetCategory.GROWTH, r.growthSource(), batch);
            }
            statistics.save(s);
        }

        Set<String> groupSeen = new HashSet<>();
        for (GroupRow row : batch.groups()) {
            if (row.year() != y) continue;
            validateGroup(row);
            CensusRegion region = regionMap.get(row.code());
            if (region == null) throw new IllegalArgumentException("Import group has no region: " + row.code());
            String k = groupKey(region.getId(), row.name());
            if (!groupSeen.add(row.category() + "|" + k)) throw new IllegalArgumentException("Duplicate group: " + k);
            if (row.category() == DatasetCategory.RELIGION) {
                var entity = relMap.getOrDefault(k, ReligionStatistics.builder().region(region).name(row.name()).build());
                entity.setPopulation(row.population()); entity.setMale(row.male()); entity.setFemale(row.female());
                entity.setBasePopulation(row.denominator()); entity.setSourceUrl(row.source()); religions.save(entity);
            } else {
                var entity = casteMap.getOrDefault(k, CasteStatistics.builder().region(region).name(row.name()).build());
                entity.setPopulation(row.population()); entity.setMale(row.male()); entity.setFemale(row.female());
                entity.setBasePopulation(row.denominator()); entity.setSourceUrl(row.source()); castes.save(entity);
            }
            register(sourceMap, year, row.category(), row.source(), batch);
        }
        Set<DatasetCategory> categories = sourceMap.values().stream().filter(r -> r.getImportedAt() != null)
                .map(CensusRelease::getCategory).collect(Collectors.toSet());
        if (!categories.isEmpty()) year.setStatus(categories.size() == DatasetCategory.values().length
                ? CensusStatus.PUBLISHED : CensusStatus.PARTIALLY_PUBLISHED);
    }

    private static String groupKey(Long id, String name) { return id + "|" + name; }
    private static String releaseKey(DatasetCategory category, String source) { return category + "|" + source; }

    private void register(Map<String, CensusRelease> map, CensusYear year, DatasetCategory category, String source, Batch batch) {
        if (!officialUrl(source)) throw new IllegalArgumentException("An official census source URL is required.");
        String key = releaseKey(category, source);
        Source meta = batch.sources().get(source);
        if (meta == null) throw new IllegalArgumentException("Missing source metadata.");
        CensusRelease release = map.get(key);
        if (release != null && release.getImportedAt() != null && Objects.equals(release.getChecksum(), meta.sha256())) return;
        if (release == null) release = CensusRelease.builder().censusYear(year).category(category).sourceUrl(source).build();
        release.setTitle(meta.title()); release.setChecksum(meta.sha256());
        release.setImportedAt(Instant.now());
        if (release.getDiscoveredAt() == null) release.setDiscoveredAt(Instant.now());
        release.setNote("Official workbook imported. Coverage depends on the source.");
        map.put(key, releases.save(release));
    }

    @Transactional
    public void discovered(int year, DatasetCategory category, String url, String title, String note) {
        if (!officialUrl(url)) throw new IllegalArgumentException("Unofficial source");
        CensusRelease release = releases.findByCensusYear_YearAndCategoryAndSourceUrl(year, category, url)
                .orElseGet(() -> CensusRelease.builder().censusYear(getYear(year)).category(category).sourceUrl(url).title(title).build());
        if (release.getImportedAt() != null) return;
        if (release.getDiscoveredAt() == null) release.setDiscoveredAt(Instant.now());
        release.setNote(note);
        releases.save(release);
    }

    @Transactional(readOnly = true)
    public boolean unchanged(int year, String source, String checksum) {
        return releases.findAllByCensusYear_Year(year).stream().anyMatch(r -> source.equals(r.getSourceUrl()) &&
                checksum.equals(r.getChecksum()) && r.getImportedAt() != null);
    }

    private static void validate(RegionRow r) {
        if (r.code() == null || r.code().length() > 40 || r.name() == null || r.name().isBlank()) throw new IllegalArgumentException("Invalid region");
        counts(r.population(), r.male(), r.female());
        counts(r.population(), r.rural(), r.urban());
        for (var v : Arrays.asList(r.literacy(), r.maleLiteracy(), r.femaleLiteracy()))
            if (v != null && (v.signum() < 0 || v.compareTo(BigDecimal.valueOf(100)) > 0)) throw new IllegalArgumentException("Invalid literacy rate: " + r.code());
        if (r.density() != null && r.density() < 0) throw new IllegalArgumentException("Invalid density");
    }

    private static void validateGroup(GroupRow r) {
        if (r.category() != DatasetCategory.CASTE && r.category() != DatasetCategory.RELIGION)
            throw new IllegalArgumentException("Wrong group category");
        if (r.name() == null || r.name().isBlank() || r.name().length() > 160) throw new IllegalArgumentException("Invalid group");
        counts(r.population(), r.male(), r.female());
        if (r.population() == null || r.denominator() == null || r.denominator() < r.population())
            throw new IllegalArgumentException("Invalid group population or denominator");
    }

    private static void counts(Long total, Long a, Long b) {
        for (Long value : Arrays.asList(total, a, b)) if (value != null && value < 0) throw new IllegalArgumentException("Negative count");
        if (total != null && a != null && b != null && (a > total || b != total - a))
            throw new IllegalArgumentException("Population components do not match total");
    }
}
