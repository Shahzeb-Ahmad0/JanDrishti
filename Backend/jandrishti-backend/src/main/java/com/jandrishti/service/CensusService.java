package com.jandrishti.service;

import com.jandrishti.dto.CensusDtos.*;
import com.jandrishti.entity.*;
import com.jandrishti.enums.*;
import com.jandrishti.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.util.*;
import java.util.stream.Collectors;
import static com.jandrishti.service.CensusMath.percentage;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class CensusService {
    public static final List<Integer> SUPPORTED_YEARS = List.of(1991, 2001, 2011, 2027);
    private static final String BOUNDARY_NOTE = "Historical boundaries and coverage can differ. Compare like-for-like geographies only.";
    private final CensusYearRepository years;
    private final CensusRegionRepository regions;
    private final CensusStatisticsRepository statistics;
    private final ReligionStatisticsRepository religions;
    private final CasteStatisticsRepository castes;
    private final CensusReleaseRepository releases;

    public List<Year> years() {
        return SUPPORTED_YEARS.stream().map(y -> new Year(y, status(y))).toList();
    }

    public CensusStatus status(int year) {
        validateYear(year);
        return years.findByYear(year).map(CensusYear::getStatus).orElse(CensusStatus.AWAITING_RESULTS);
    }

    public static void validateYear(int year) {
        if (!SUPPORTED_YEARS.contains(year))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Supported census years are 1991, 2001, 2011 and 2027.");
    }

    public List<Region> regions(int year) {
        validateYear(year);
        var stats = statistics.findAllByRegion_CensusYear_Year(year).stream()
                .collect(Collectors.toMap(s -> s.getRegion().getId(), s -> s));
        Map<Long, List<Group>> religionMap = new HashMap<>();
        for (var r : religions.findAllByRegion_CensusYear_Year(year)) {
            religionMap.computeIfAbsent(r.getRegion().getId(), k -> new ArrayList<>()).add(
                    group(r.getName(), r.getPopulation(), r.getMale(), r.getFemale(), r.getBasePopulation(), r.getSourceUrl()));
        }
        Map<Long, List<Group>> casteMap = new HashMap<>();
        for (var c : castes.findAllByRegion_CensusYear_Year(year)) {
            casteMap.computeIfAbsent(c.getRegion().getId(), k -> new ArrayList<>()).add(
                    group(c.getName(), c.getPopulation(), c.getMale(), c.getFemale(), c.getBasePopulation(), c.getSourceUrl()));
        }
        return regions.findAllByCensusYear_YearOrderByNameAsc(year).stream().map(r -> {
            CensusStatistics s = stats.getOrDefault(r.getId(), new CensusStatistics());
            var sources = new LinkedHashMap<String, String>();
            putSource(sources, "population", s.getPopulationSourceUrl());
            putSource(sources, "literacy", s.getLiteracySourceUrl());
            putSource(sources, "density", s.getDensitySourceUrl());
            putSource(sources, "growth", s.getGrowthSourceUrl());
            List<Group> rel = new ArrayList<>(religionMap.getOrDefault(r.getId(), List.of()));
            rel.sort(Comparator.comparing(Group::population, Comparator.nullsLast(Comparator.reverseOrder())).thenComparing(Group::name));
            List<Group> social = new ArrayList<>(casteMap.getOrDefault(r.getId(), List.of()));
            social.sort(Comparator.comparing(Group::name));
            return new Region(r.getId(), year, r.getRegionCode(), r.getName(), r.getCurrentName(), r.getRegionType(),
                    r.getParent() == null ? null : r.getParent().getRegionCode(),
                    r.getRegionType() == RegionType.DISTRICT && r.getParent() != null ? r.getParent().getName() : null,
                    r.getCoverageNote(), s.getTotalPopulation(), s.getMalePopulation(), s.getFemalePopulation(),
                    s.getRuralPopulation(), s.getUrbanPopulation(),
                    percentage(s.getRuralPopulation(), s.getTotalPopulation()), percentage(s.getUrbanPopulation(), s.getTotalPopulation()),
                    s.getLiteracy(), s.getMaleLiteracy(), s.getFemaleLiteracy(), s.getSexRatio(), s.getPopulationDensity(),
                    s.getPopulationGrowth(), rel, social, sources);
        }).toList();
    }

    private static void putSource(Map<String, String> map, String key, String value) {
        if (value != null && !value.isBlank()) map.put(key, value);
    }

    private static Group group(String name, Long pop, Long male, Long female, Long denominator, String source) {
        return new Group(name, pop, male, female, percentage(pop, denominator), denominator, source);
    }

    private static boolean state(Region r) {
        return r.type() == RegionType.STATE || r.type() == RegionType.UNION_TERRITORY;
    }

    private static boolean matches(Region r, String query) {
        return query != null && (query.equalsIgnoreCase(r.name()) || query.equalsIgnoreCase(r.currentName()) || query.equalsIgnoreCase(r.code()));
    }

    private Optional<Region> find(List<Region> list, String state, String district) {
        String selected = state == null || state.isBlank() ? "All India" : state.trim();
        if (selected.equalsIgnoreCase("All India") || selected.equalsIgnoreCase("India"))
            return district == null || district.isBlank() ? list.stream().filter(r -> r.type() == RegionType.COUNTRY).findFirst() : Optional.empty();
        var parent = list.stream().filter(CensusService::state).filter(r -> matches(r, selected)).findFirst();
        if (district == null || district.isBlank()) return parent;
        return parent.flatMap(p -> list.stream().filter(r -> r.type() == RegionType.DISTRICT && p.code().equals(r.parentCode()))
                .filter(r -> matches(r, district.trim())).findFirst());
    }

    public Region region(int year, String state, String district) {
        return find(regions(year), state, district).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND, "No matching geographical record for this census year."));
    }

    public Region byId(long id) {
        var entity = regions.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Region not found."));
        return regions(entity.getCensusYear().getYear()).stream().filter(r -> r.id().equals(id)).findFirst()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Region not found."));
    }

    public List<Region> search(int year, String query) {
        String term = query == null ? "" : query.trim().toLowerCase(Locale.ROOT);
        if (term.isEmpty()) return List.of();
        return regions(year).stream().filter(r -> r.type() != RegionType.COUNTRY)
                .filter(r -> r.name().toLowerCase(Locale.ROOT).contains(term)
                        || (r.currentName() != null && r.currentName().toLowerCase(Locale.ROOT).contains(term)))
                .limit(50).toList();
    }

    public Dashboard dashboard(int year) {
        List<Region> all = regions(year);
        var states = all.stream().filter(CensusService::state).toList();
        Map<String, List<Region>> districtMap = new LinkedHashMap<>();
        for (Region s : states) districtMap.put(s.name(), all.stream()
                .filter(r -> r.type() == RegionType.DISTRICT && s.code().equals(r.parentCode())).toList());
        Map<String, List<Group>> rel = new LinkedHashMap<>(), social = new LinkedHashMap<>();
        Map<String, Overview> overview = new LinkedHashMap<>();
        Map<String, List<EducationRow>> eduDistrict = new LinkedHashMap<>();
        Literacy nationalLiteracy = new Literacy(null, null, null);
        for (Region r : all) {
            if (r.type() == RegionType.DISTRICT) continue;
            rel.put(r.name(), r.religions());
            social.put(r.name(), r.castes());
            var literacy = new Literacy(r.literacy(), r.maleLiteracy(), r.femaleLiteracy());
            if (r.type() == RegionType.COUNTRY) nationalLiteracy = literacy;
            overview.put(r.name(), new Overview(r.population(), r.male(), r.female(), r.ruralPopulation(), r.urbanPopulation(),
                    r.ruralPercentage(), r.urbanPercentage(), r.sexRatio(), r.populationDensity(), r.populationGrowth(),
                    String.valueOf(year == 2027 ? 2011 : year - 10), literacy, r.religions(), r.castes(), r.coverageNote(), r.sources()));
        }
        for (var entry : districtMap.entrySet()) eduDistrict.put(entry.getKey(), entry.getValue().stream().map(CensusService::educationRow).toList());
        return new Dashboard(year, status(year), states.stream().map(Region::name).toList(), overview, states,
                districtMap, rel, social, new Education(nationalLiteracy, states.stream().map(CensusService::educationRow).toList(), eduDistrict));
    }

    private static EducationRow educationRow(Region r) {
        return new EducationRow(r.name(), r.currentName(), r.literacy(), r.maleLiteracy(), r.femaleLiteracy());
    }

    public List<HistoryRow> history(String state, String district) {
        return SUPPORTED_YEARS.stream().map(y -> new HistoryRow(y, status(y), find(regions(y), state, district).orElse(null))).toList();
    }

    public Comparison compare(int firstYear, String firstState, String firstDistrict,
                              int secondYear, String secondState, String secondDistrict) {
        return new Comparison(region(firstYear, firstState, firstDistrict), region(secondYear, secondState, secondDistrict), BOUNDARY_NOTE);
    }

    public List<Release> sources(int year) {
        validateYear(year);
        return releases.findAllByCensusYear_Year(year).stream().map(r -> new Release(
                r.getCategory().getLabel(), r.getSourceUrl(), r.getTitle(), r.getDiscoveredAt(),
                r.getImportedAt(), r.getNote(), r.getChecksum())).toList();
    }

    public List<Tracker> tracker(int year) {
        validateYear(year);
        var list = releases.findAllByCensusYear_Year(year);
        return Arrays.stream(DatasetCategory.values()).map(c -> {
            var candidates = list.stream().filter(r -> r.getCategory() == c).toList();
            var imported = candidates.stream().filter(r -> r.getImportedAt() != null)
                    .max(Comparator.comparing(CensusRelease::getImportedAt)).orElse(null);
            var discovered = candidates.stream().filter(r -> r.getDiscoveredAt() != null)
                    .max(Comparator.comparing(CensusRelease::getDiscoveredAt)).orElse(null);
            var item = imported != null ? imported : discovered;
            return new Tracker(c.ordinal() + 1, c.getLabel(), c.getDescription(),
                    imported != null ? "Available" : discovered != null ? "Published" : "Awaiting Release",
                    null, imported != null ? imported.getImportedAt() : null,
                    item == null ? null : item.getSourceUrl(),
                    imported != null ? "Imported records are available. Geographic coverage may be partial." :
                            discovered != null ? "Official dataset found. Validation or format support is pending." : "No supported official dataset has been imported.");
        }).toList();
    }
}
