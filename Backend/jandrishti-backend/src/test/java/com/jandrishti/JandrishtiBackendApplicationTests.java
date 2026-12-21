package com.jandrishti;

import com.jandrishti.importer.SeedLoader;
import com.jandrishti.importer.ImportService;
import com.jandrishti.service.CensusService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import java.net.URI;
import java.net.http.*;
import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT, properties = {
        "spring.datasource.url=jdbc:h2:mem:jandrishti_test;MODE=MySQL;DB_CLOSE_DELAY=-1",
        "spring.datasource.driver-class-name=org.h2.Driver",
        "spring.datasource.username=sa",
        "spring.datasource.password=",
        "spring.jpa.hibernate.ddl-auto=create-drop",
        "jandrishti.monitor.enabled=false"
})
class JandrishtiBackendApplicationTests {
    @LocalServerPort int port;
    @Autowired CensusService census;
    @Autowired ImportService importer;
    private final HttpClient http=HttpClient.newHttpClient();

    private HttpResponse<String> get(String path) throws Exception {
        return http.send(HttpRequest.newBuilder(URI.create("http://localhost:"+port+"/api/v1/census"+path)).GET().build(),
                HttpResponse.BodyHandlers.ofString());
    }

    @Test
    void dashboardSearchTrackerAndErrors() throws Exception {
        var response=get("/2011/dashboard");
        assertEquals(200,response.statusCode());
        assertTrue(response.body().contains("1210854977"));
        assertTrue(response.body().contains("Prayagraj"));
        assertEquals(676,census.regions(2011).size());
        assertEquals(0,census.regions(2027).size());
        assertTrue(get("/2027/tracker").body().contains("Awaiting Release"));
        assertTrue(get("/2011/search?q=Prayagraj").body().contains("Allahabad"));
        assertEquals(404,get("/2011/region?state=Unknown").statusCode());
        assertEquals(400,get("/2020/dashboard").statusCode());
        assertEquals(200,get("/history?state=Uttar%20Pradesh").statusCode());
    }

    @Test
    void seedUpsertsAreIdempotent() throws Exception {
        int before=census.regions(2011).size();
        importer.apply(SeedLoader.load());
        assertEquals(before,census.regions(2011).size());
        assertEquals(8,census.region(2011,"All India",null).religions().size());
    }
}
