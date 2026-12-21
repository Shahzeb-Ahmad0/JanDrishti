package com.jandrishti;

import com.jandrishti.enums.*;
import com.jandrishti.importer.*;
import com.jandrishti.service.CensusMath;
import org.junit.jupiter.api.Test;
import org.springframework.core.io.ClassPathResource;
import java.math.BigDecimal;
import java.util.List;
import static org.junit.jupiter.api.Assertions.*;

class SeedDataTests {
    @Test
    void validatesOfficialSeed() throws Exception {
        var batch=SeedLoader.load();
        var india=batch.regions().stream().filter(r->r.year()==2011 && r.code().equals("00")).findFirst().orElseThrow();
        assertEquals(1_210_854_977L, india.population());
        assertEquals(623_270_258L, india.male());
        assertEquals(587_584_719L, india.female());
        assertEquals(640, batch.regions().stream().filter(r->r.year()==2011 && r.type()==RegionType.DISTRICT).count());
        assertEquals(35, batch.regions().stream().filter(r->r.year()==2011 && (r.type()==RegionType.STATE || r.type()==RegionType.UNION_TERRITORY)).count());
        assertTrue(batch.regions().stream().noneMatch(r->r.year()==2027));
        assertTrue(batch.groups().stream().allMatch(g->g.year()!=2027 && ImportService.officialUrl(g.source())));
        assertTrue(batch.groups().stream().anyMatch(g->g.year()==2011 && g.code().equals("00") && g.name().equals("Hindu") && g.population()==966257353L));
    }

    @Test
    void parsesOriginalGovernmentPcaWorkbook() throws Exception {
        byte[] workbook;
        try(var in=new ClassPathResource("census/pca-2011.xlsx").getInputStream()){workbook=in.readAllBytes();}
        var batch=new OfficialWorkbookReader().read(2011,OfficialWorkbookReader.Format.PCA,workbook,
                "https://censusindia.gov.in/nada/index.php/catalog/6191/download/9268/DDW_PCA0000_2011_Indiastatedist.xlsx",
                "Official PCA 2011", List.of());
        assertEquals(676,batch.regions().size());
        var up=batch.regions().stream().filter(r->r.code().equals("09")).findFirst().orElseThrow();
        assertEquals(199812341L,up.population());
        assertEquals(new BigDecimal("77.28"),up.maleLiteracy());
        assertEquals(new BigDecimal("57.18"),up.femaleLiteracy());
        assertEquals(1352,batch.groups().size());
    }

    @Test
    void calculatesRatesAndMissingValues() {
        assertEquals(new BigDecimal("75.00"), CensusMath.literacy(75L, 120L, 20L));
        assertNull(CensusMath.percentage(null, 100L));
        assertNull(CensusMath.percentage(0L, 0L));
        assertEquals(943, CensusMath.sexRatio(587584719L,623270258L));
        assertFalse(ImportService.officialUrl("http://censusindia.gov.in/test"));
        assertFalse(ImportService.officialUrl("https://censusindia.gov.in.evil.example/"));
    }
}
