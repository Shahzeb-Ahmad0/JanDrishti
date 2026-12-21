package com.jandrishti.controller;

import com.jandrishti.dto.CensusDtos.*;
import com.jandrishti.service.CensusService;
import com.jandrishti.importer.OfficialCatalogMonitor;
import jakarta.validation.constraints.Size;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/v1/census")
@RequiredArgsConstructor
public class CensusController {
    private final CensusService service;
    private final OfficialCatalogMonitor monitor;

    @GetMapping("/monitor")
    public OfficialCatalogMonitor.CheckStatus monitor() { return monitor.status(); }

    @GetMapping("/years")
    public List<Year> years() { return service.years(); }

    @GetMapping("/{year}/dashboard")
    public Dashboard dashboard(@PathVariable int year) { return service.dashboard(year); }

    @GetMapping("/{year}/regions")
    public List<Region> regions(@PathVariable int year) { return service.regions(year); }

    @GetMapping("/{year}/region")
    public Region region(@PathVariable int year, @RequestParam(defaultValue = "All India") @Size(max = 150) String state,
                         @RequestParam(required = false) @Size(max = 150) String district) {
        return service.region(year, state, district);
    }

    @GetMapping("/regions/{id}")
    public Region byId(@PathVariable long id) { return service.byId(id); }

    @GetMapping("/{year}/search")
    public List<Region> search(@PathVariable int year, @RequestParam @Size(max = 150) String q) {
        return service.search(year, q);
    }

    @GetMapping("/{year}/religion")
    public List<Group> religion(@PathVariable int year, @RequestParam(defaultValue = "All India") @Size(max = 150) String state,
                                @RequestParam(required = false) @Size(max = 150) String district) {
        return service.region(year, state, district).religions();
    }

    @GetMapping("/{year}/caste")
    public List<Group> caste(@PathVariable int year, @RequestParam(defaultValue = "All India") @Size(max = 150) String state,
                             @RequestParam(required = false) @Size(max = 150) String district) {
        return service.region(year, state, district).castes();
    }

    @GetMapping("/{year}/education")
    public Education education(@PathVariable int year) { return service.dashboard(year).education(); }

    @GetMapping("/history")
    public List<HistoryRow> history(@RequestParam(defaultValue = "All India") @Size(max = 150) String state,
                                    @RequestParam(required = false) @Size(max = 150) String district) {
        return service.history(state, district);
    }

    @GetMapping("/compare")
    public Comparison compare(@RequestParam int firstYear, @RequestParam @Size(max = 150) String firstState,
                              @RequestParam(required = false) @Size(max = 150) String firstDistrict,
                              @RequestParam int secondYear, @RequestParam @Size(max = 150) String secondState,
                              @RequestParam(required = false) @Size(max = 150) String secondDistrict) {
        return service.compare(firstYear, firstState, firstDistrict, secondYear, secondState, secondDistrict);
    }

    @GetMapping("/{year}/tracker")
    public List<Tracker> tracker(@PathVariable int year) { return service.tracker(year); }

    @GetMapping("/{year}/sources")
    public List<Release> sources(@PathVariable int year) { return service.sources(year); }
}
