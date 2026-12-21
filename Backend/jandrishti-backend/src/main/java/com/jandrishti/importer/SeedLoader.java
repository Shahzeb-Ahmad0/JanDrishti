package com.jandrishti.importer;

import com.jandrishti.enums.DatasetCategory;
import com.jandrishti.enums.RegionType;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;
import java.io.*;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.util.*;
import static com.jandrishti.importer.ImportRows.*;

@Component
@RequiredArgsConstructor
@Slf4j
public class SeedLoader implements ApplicationRunner {
    private final ImportService importer;
    @Value("${jandrishti.seed.enabled:true}")
    private boolean enabled;

    @Override
    public void run(ApplicationArguments args) throws IOException {
        importer.initializeYears();
        if (!enabled) return;
        Batch batch = load();
        // Idempotent database upserts, with validation before commit.
        importer.apply(batch);
        log.info("Historical census data loaded: {} regions, {} social/religious records", batch.regions().size(), batch.groups().size());
    }

    public static Batch load() throws IOException {
        var sources = new LinkedHashMap<String, Source>();
        for (String[] a : read("sources.tsv", 3)) sources.put(a[0], new Source(a[1], a[2]));
        List<RegionRow> regions = new ArrayList<>();
        for (String[] a : read("regions.tsv", 22)) regions.add(new RegionRow(
                Integer.parseInt(a[0]), a[1], empty(a[2]), RegionType.valueOf(a[3]), a[4], empty(a[5]),
                empty(a[6]), number(a[7]), number(a[8]), number(a[9]), number(a[10]), number(a[11]),
                decimal(a[12]), decimal(a[13]), decimal(a[14]), integer(a[15]), integer(a[16]), decimal(a[17]),
                empty(a[18]), empty(a[19]), empty(a[20]), empty(a[21])));
        List<GroupRow> groups = new ArrayList<>();
        for (String[] a : read("groups.tsv", 9)) groups.add(new GroupRow(Integer.parseInt(a[0]), a[1],
                DatasetCategory.valueOf(a[2]), a[3], number(a[4]), number(a[5]), number(a[6]), number(a[7]), a[8]));
        return new Batch(regions, groups, sources);
    }

    private static List<String[]> read(String file, int columns) throws IOException {
        try (var in = new BufferedReader(new InputStreamReader(new ClassPathResource("census/" + file).getInputStream(), StandardCharsets.UTF_8))) {
            in.readLine();
            var result = new ArrayList<String[]>();
            for (String line; (line = in.readLine()) != null;) {
                String[] parts = line.split("\t", -1);
                if (parts.length != columns) throw new IOException("Invalid row in " + file);
                result.add(parts);
            }
            return result;
        }
    }
    private static String empty(String value) { return value.isBlank() ? null : value; }
    private static Long number(String v) { return v.isBlank() ? null : Long.valueOf(v); }
    private static Integer integer(String v) { return v.isBlank() ? null : Integer.valueOf(v); }
    private static BigDecimal decimal(String v) { return v.isBlank() ? null : new BigDecimal(v); }
}
