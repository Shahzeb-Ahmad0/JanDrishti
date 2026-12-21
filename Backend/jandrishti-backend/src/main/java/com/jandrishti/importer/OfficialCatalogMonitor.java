package com.jandrishti.importer;

import com.jandrishti.enums.DatasetCategory;
import com.jandrishti.service.CensusService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.jsoup.Jsoup;
import org.jsoup.nodes.Document;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import java.io.*;
import java.net.*;
import java.net.http.*;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.*;
import java.util.*;
import static com.jandrishti.importer.OfficialWorkbookReader.Format;

@Component
@RequiredArgsConstructor
@Slf4j
public class OfficialCatalogMonitor {
    private static final int YEAR = 2027;
    private static final int MAX_BYTES = 40 * 1024 * 1024;
    private final ImportService importer;
    private final OfficialWorkbookReader reader;
    private final CensusService census;
    private final HttpClient http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(15)).followRedirects(HttpClient.Redirect.NEVER).build();
    @Value("${jandrishti.monitor.enabled:true}") private boolean enabled;
    @Value("${jandrishti.monitor.catalog-url}") private String catalogUrl;
    private volatile CheckStatus status = new CheckStatus(null, null, 0, "Not checked yet");

    public record CheckStatus(Instant lastChecked, Instant lastSuccessfulCheck, int datasetsFound, String message) {}
    public CheckStatus status() { return status; }

    @Scheduled(fixedDelayString = "${jandrishti.monitor.interval-ms:21600000}", initialDelayString = "${jandrishti.monitor.initial-delay-ms:30000}")
    public void check() {
        if(!enabled) return;
        Instant start=Instant.now(); int successes=0, errors=0;
        Map<String,String> candidates=new LinkedHashMap<>();
        for(String search : List.of("2027 Primary Census Abstract","2027 Population by religious community","2027 Number of villages towns households population and area",
                "2027 Decadal variation in population","2027 Scheduled Castes Scheduled Tribes")) {
            try {
                String root=catalogUrl.split("\\?")[0];
                for(int page=1;page<=3;page++){
                    String url=root+"?page="+page+"&sk="+URLEncoder.encode(search,StandardCharsets.UTF_8);
                    Document doc=html(url);
                    int added=0;
                    for(var a:doc.select("a[href]")){
                        String href=a.absUrl("href"), title=a.text().trim();
                        if(ImportService.officialUrl(href) && href.matches("https://(?:www\\.)?censusindia\\.gov\\.in/nada/index\\.php/catalog/\\d+/?") &&
                                title.matches("(?is).*\\b2027\\b.*") && category(title)!=null && !candidates.containsKey(href)){
                            candidates.put(href,title);added++;
                        }
                    }
                    if(added==0)break;
                }
                successes++;
            } catch(Exception e){errors++;log.warn("Official catalogue check failed: {}",e.getMessage());}
        }
        // Try population workbooks before related tables.
        List<Map.Entry<String,String>> ordered=new ArrayList<>(candidates.entrySet());
        ordered.sort(Comparator.comparingInt(e -> category(e.getValue())==DatasetCategory.POPULATION?0:1));
        for(var candidate:ordered){
            try { process(candidate.getKey(),candidate.getValue()); }
            catch(Exception e){errors++;log.warn("Official release awaits validation: {} ({})",candidate.getKey(),e.getMessage());}
        }
        status=new CheckStatus(start,successes>0 && errors==0?Instant.now():status.lastSuccessfulCheck(),candidates.size(),
                errors==0?"Catalogue check completed": "Check completed with "+errors+" source or validation error(s); previously imported data retained.");
    }

    private void process(String url,String title) throws Exception {
        DatasetCategory category=category(title);
        if(category==null)return;
        Document doc=html(url);
        importer.discovered(YEAR,category,url,title,"Official catalogue entry detected. Workbook validation pending.");
        Format format=switch(category){
            case POPULATION -> Format.PCA; case RELIGION -> Format.C01;
            case DENSITY -> Format.A01; case GROWTH -> Format.A02; default -> null;
        };
        if(format==null)return;
        for(var link:doc.select("a[href]")){
            String file=link.absUrl("href");
            if(!ImportService.officialUrl(file) || !file.contains("/download/") || !file.toLowerCase(Locale.ROOT).matches(".*\\.xlsx?(?:\\?.*)?$"))continue;
            byte[] bytes=fetch(file);
            String checksum=HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(bytes));
            if(importer.unchanged(YEAR,file,checksum)) continue;
            var batch=reader.read(YEAR,format,bytes,file,title,census.regions(YEAR));
            importer.apply(batch);
            log.info("Imported official Census 2027 dataset {}",file);
        }
    }

    private static DatasetCategory category(String raw) {
        String t=raw.toLowerCase(Locale.ROOT);
        if(!t.contains("2027") || t.contains("notification") || t.contains("manual") || t.contains("questionnaire") || t.contains("circular"))return null;
        if(t.contains("population by religious community") && !t.contains("annexure"))return DatasetCategory.RELIGION;
        if(t.contains("primary census abstract") && !t.contains("scheduled") && !t.contains("(sc)") && !t.contains("(st)") && !t.contains("religion"))return DatasetCategory.POPULATION;
        if(t.contains("number of villages") && t.contains("population and area"))return DatasetCategory.DENSITY;
        if(t.contains("decadal variation in population") && !t.contains("note"))return DatasetCategory.GROWTH;
        if(t.contains("scheduled caste") && t.contains("scheduled tribe") && t.contains("population"))return DatasetCategory.CASTE;
        return null;
    }

    private Document html(String url) throws Exception {
        return Jsoup.parse(new ByteArrayInputStream(fetch(url)), null, url);
    }

    private byte[] fetch(String url) throws Exception {
        URI uri=URI.create(url);
        for(int redirects=0;redirects<=4;redirects++){
            if(!ImportService.officialUrl(uri.toString()) || !("censusindia.gov.in".equalsIgnoreCase(uri.getHost()) || "www.censusindia.gov.in".equalsIgnoreCase(uri.getHost())))throw new IOException("Outside official Census host");
            HttpRequest request=HttpRequest.newBuilder(uri).timeout(Duration.ofSeconds(60))
                    .header("User-Agent","JanDrishti-Census-Dashboard/1.0").GET().build();
            var response=http.send(request,HttpResponse.BodyHandlers.ofInputStream());
            try(InputStream in=response.body()){
                if(response.statusCode()>=300 && response.statusCode()<400){
                    uri=uri.resolve(response.headers().firstValue("location").orElseThrow(()->new IOException("Redirect without location")));continue;
                }
                if(response.statusCode()!=200)throw new IOException("Official site HTTP "+response.statusCode());
                byte[] data=in.readNBytes(MAX_BYTES+1);
                if(data.length>MAX_BYTES)throw new IOException("File exceeds safe import limit");
                return data;
            }
        }
        throw new IOException("Too many redirects");
    }
}
