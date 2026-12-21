package com.jandrishti.importer;

import com.jandrishti.dto.CensusDtos.Region;
import com.jandrishti.enums.*;
import com.jandrishti.service.CensusMath;
import org.apache.poi.ss.usermodel.*;
import org.springframework.stereotype.Component;
import java.io.*;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.security.MessageDigest;
import java.util.*;
import static com.jandrishti.importer.ImportRows.*;

@Component
public class OfficialWorkbookReader {
    public enum Format { PCA, C01, A01, A02 }
    private static final Set<String> UTS = Set.of("Delhi", "Chandigarh", "Ladakh", "Jammu and Kashmir",
            "Lakshadweep", "Puducherry", "Dadra and Nagar Haveli and Daman and Diu", "Andaman and Nicobar Islands");
    private static final List<String> RELIGIONS = List.of("Hindu", "Muslim", "Christian", "Sikh", "Buddhist",
            "Jain", "Other Religions and Persuasions", "Religion Not Stated");

    public Batch read(int year, Format format, byte[] bytes, String url, String title, List<Region> existing) throws Exception {
        if (!ImportService.officialUrl(url)) throw new IOException("Unofficial workbook URL");
        var meta = Map.of(url, new Source(title, HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(bytes))));
        try (Workbook wb = WorkbookFactory.create(new ByteArrayInputStream(bytes))) {
            Sheet sheet = wb.getSheetAt(0);
            if (sheet.getLastRowNum() > 100_000) throw new IOException("Workbook too large for this importer");
            Map<String, Region> byCode = new HashMap<>();
            existing.forEach(r -> byCode.put(r.code(), r));
            return switch (format) {
                case PCA -> pca(year, sheet, url, meta);
                case C01 -> religion(year, sheet, byCode, url, meta);
                case A01 -> area(year, sheet, byCode, url, meta);
                case A02 -> growth(year, sheet, byCode, url, meta);
            };
        }
    }

    private static String cell(Row row, int index) {
        Cell c = row == null ? null : row.getCell(index, Row.MissingCellPolicy.RETURN_BLANK_AS_NULL);
        if (c == null) return "";
        if (c.getCellType() == CellType.NUMERIC) return BigDecimal.valueOf(c.getNumericCellValue()).stripTrailingZeros().toPlainString();
        if (c.getCellType() == CellType.STRING) return c.getStringCellValue().trim();
        // A changed or formula-driven workbook requires a reviewed adapter.
        return "";
    }
    private static BigDecimal decimal(Row r, int index) {
        String value = cell(r, index).replace(",", "").replace(" ", "");
        if (value.isBlank() || value.equals("-") || value.equals("--") || value.equals("---")) return null;
        try { return new BigDecimal(value); }
        catch (NumberFormatException e) { throw new IllegalArgumentException("Unexpected numeric cell at row " + (r.getRowNum()+1)); }
    }
    private static Long count(Row row, int index) { BigDecimal n = decimal(row, index); return n == null ? null : n.longValueExact(); }
    private static boolean zero(String s) { return s.matches("0+"); }
    private static String padded(String s, int width) {
        if (!s.matches("[0-9]+")) throw new IllegalArgumentException("Unexpected geographic code");
        return String.format(Locale.ROOT, "%0" + width + "d", Integer.parseInt(s));
    }
    private static String code(String state, String district) {
        return zero(state) ? "00" : zero(district) ? padded(state,2) : padded(state,2) + "-" + padded(district,3);
    }
    private static String pretty(String s) {
        String n = s.replace("&", " AND ").trim().replaceAll("\\s+", " ");
        if (n.equals(n.toUpperCase(Locale.ROOT))) {
            n = Arrays.stream(n.toLowerCase(Locale.ROOT).split(" ")).map(w -> w.equals("and") ? w :
                    w.substring(0,1).toUpperCase(Locale.ROOT)+w.substring(1)).reduce((a,b)->a+" "+b).orElse(n);
        }
        return n.equalsIgnoreCase("NCT of Delhi") || n.equalsIgnoreCase("Nct Of Delhi") ? "Delhi" : n;
    }
    private static RegionType type(String code, String name) {
        if (code.equals("00")) return RegionType.COUNTRY;
        if (code.contains("-")) return RegionType.DISTRICT;
        return UTS.contains(name) ? RegionType.UNION_TERRITORY : RegionType.STATE;
    }
    private static String parent(String code) { return code.equals("00") ? null : code.contains("-") ? code.split("-")[0] : "00"; }
    private static String alias(String name) {
        return switch (name) { case "Allahabad" -> "Prayagraj"; case "Orissa" -> "Odisha";
            case "Pondicherry" -> "Puducherry"; case "Uttaranchal" -> "Uttarakhand"; default -> null; };
    }

    private Batch pca(int year, Sheet sheet, String url, Map<String, Source> sources) {
        Row header = sheet.getRow(0);
        Map<String,Integer> columns = new HashMap<>();
        for (int i=0; header != null && i<header.getLastCellNum(); i++) columns.put(cell(header,i).toUpperCase(Locale.ROOT),i);
        List<String> required = List.of("STATE","DISTRICT","LEVEL","NAME","TRU","TOT_P","TOT_M","TOT_F","P_06","M_06","F_06","P_LIT","M_LIT","F_LIT","P_SC","M_SC","F_SC","P_ST","M_ST","F_ST");
        if (!columns.keySet().containsAll(required)) throw new IllegalArgumentException("PCA header does not match the supported government workbook schema.");
        record Key(String region,String residence) {}
        Map<Key, Row> data = new LinkedHashMap<>();
        for (int i=1;i<=sheet.getLastRowNum();i++) {
            Row r=sheet.getRow(i);
            String level=cell(r,columns.get("LEVEL")).toLowerCase(Locale.ROOT);
            if (!Set.of("india","country","state","union territory","district").contains(level)) continue;
            String residence=cell(r,columns.get("TRU")).toLowerCase(Locale.ROOT);
            if (!Set.of("total","rural","urban").contains(residence)) continue;
            String k=code(cell(r,columns.get("STATE")),cell(r,columns.get("DISTRICT")));
            if(data.put(new Key(k,residence),r)!=null) throw new IllegalArgumentException("Duplicate PCA row");
        }
        List<RegionRow> regionRows = new ArrayList<>(); List<GroupRow> groupRows = new ArrayList<>();
        for (var entry : data.entrySet()) {
            if (!entry.getKey().residence().equals("total")) continue;
            String k=entry.getKey().region(); Row r=entry.getValue();
            String name=k.equals("00")?"All India":pretty(cell(r,columns.get("NAME")));
            Long pop=count(r,columns.get("TOT_P")),m=count(r,columns.get("TOT_M")),f=count(r,columns.get("TOT_F"));
            if (pop == null || m == null || f == null || m+f!=pop) throw new IllegalArgumentException("PCA totals inconsistent");
            var lit=CensusMath.literacy(count(r,columns.get("P_LIT")),pop,count(r,columns.get("P_06")));
            var ml=CensusMath.literacy(count(r,columns.get("M_LIT")),m,count(r,columns.get("M_06")));
            var fl=CensusMath.literacy(count(r,columns.get("F_LIT")),f,count(r,columns.get("F_06")));
            Long rural=count(data.get(new Key(k,"rural")),columns.get("TOT_P"));
            Long urban=count(data.get(new Key(k,"urban")),columns.get("TOT_P"));
            regionRows.add(new RegionRow(year,k,parent(k),type(k,name),name,alias(name),null,pop,m,f,rural,urban,lit,ml,fl,
                    CensusMath.sexRatio(f,m),null,null,url,url,null,null));
            for (String prefix : List.of("SC","ST")) {
                Long p=count(r,columns.get("P_"+prefix));
                if (p!=null) groupRows.add(new GroupRow(year,k,DatasetCategory.CASTE,prefix.equals("SC")?"Scheduled Castes":"Scheduled Tribes",
                        p,count(r,columns.get("M_"+prefix)),count(r,columns.get("F_"+prefix)),pop,url));
            }
        }
        if(regionRows.isEmpty()) throw new IllegalArgumentException("No supported PCA totals");
        return new Batch(regionRows,groupRows,sources);
    }

    private Batch religion(int year, Sheet s, Map<String,Region> existing, String url, Map<String,Source> sources) {
        // C-01 2011 workbook has 3 columns per religious community and the total population denominator.
        Row header=s.getRow(2), sex=s.getRow(3);
        if (!cell(header,10).equalsIgnoreCase("Hindu") || !cell(header,13).equalsIgnoreCase("Muslim")
                || !cell(header,25).equalsIgnoreCase("Jain") || !cell(header,31).toLowerCase(Locale.ROOT).contains("religion not stated")
                || !cell(sex,10).equalsIgnoreCase("Persons")) throw new IllegalArgumentException("Unsupported C-01 workbook layout");
        List<GroupRow> result=new ArrayList<>();
        for(int i=4;i<=s.getLastRowNum();i++){
            Row r=s.getRow(i);
            if(!cell(r,6).equalsIgnoreCase("Total") || !zero(cell(r,3)) || !zero(cell(r,4))) continue;
            String k=code(cell(r,1),cell(r,2));
            if(!existing.containsKey(k)) throw new IllegalArgumentException("Import PCA geographic records before religion data: "+k);
            Long denom=count(r,7); long sum=0;
            if(denom==null) throw new IllegalArgumentException("Missing religion denominator");
            for(int j=0;j<RELIGIONS.size();j++){
                int c=10+3*j;Long p=count(r,c);
                if(p==null) throw new IllegalArgumentException("Missing group count");
                sum+=p; result.add(new GroupRow(year,k,DatasetCategory.RELIGION,RELIGIONS.get(j),p,count(r,c+1),count(r,c+2),denom,url));
            }
            if(sum!=denom) throw new IllegalArgumentException("Religion totals do not match coverage");
        }
        if(result.isEmpty()) throw new IllegalArgumentException("No supported religion rows");
        return new Batch(List.of(),result,sources);
    }

    private static RegionRow metric(int year, Region r, Integer density, BigDecimal growth, String url) {
        return new RegionRow(year,r.code(),r.parentCode(),r.type(),r.name(),r.currentName(),r.coverageNote(),
                null,null,null,null,null,null,null,null,null,density,growth,null,null,density==null?null:url,growth==null?null:url);
    }

    private Batch area(int year, Sheet s, Map<String,Region> existing, String url, Map<String,Source> sources) {
        if(!cell(s.getRow(1),14).toLowerCase(Locale.ROOT).contains("population per sq"))
            throw new IllegalArgumentException("Unsupported A-01 layout");
        List<RegionRow> result=new ArrayList<>();
        for(int i=4;i<=s.getLastRowNum();i++){
            Row r=s.getRow(i);
            if(!cell(r,5).equalsIgnoreCase("Total") || !zero(cell(r,2)))continue;
            String k=code(cell(r,0),cell(r,1)); Region old=existing.get(k);
            if(old==null || !Objects.equals(old.population(),count(r,10))) continue;
            BigDecimal d=decimal(r,14);
            if(d!=null && d.signum()>=0) result.add(metric(year,old,d.setScale(0,RoundingMode.HALF_UP).intValueExact(),null,url));
        }
        if(result.isEmpty()) throw new IllegalArgumentException("No matching A-01 geographic records");
        return new Batch(result,List.of(),sources);
    }

    private Batch growth(int year, Sheet s, Map<String,Region> existing, String url, Map<String,Source> sources) {
        if(!cell(s.getRow(0),0).toLowerCase(Locale.ROOT).contains("decadal variation"))
            throw new IllegalArgumentException("Unsupported A-02 layout");
        List<RegionRow> result=new ArrayList<>();String k=null;
        for(int i=4;i<=s.getLastRowNum();i++){
            Row r=s.getRow(i);
            if(cell(r,0).matches("[0-9]+") && cell(r,1).matches("[0-9]+"))k=code(cell(r,0),cell(r,1));
            if(k==null || !cell(r,3).matches(".*\\b"+year+"\\b.*"))continue;
            Region old=existing.get(k);
            if(old==null || !Objects.equals(old.population(),count(r,4)))continue;
            BigDecimal g=decimal(r,6);
            if(g!=null) result.add(metric(year,old,null,g.setScale(2,RoundingMode.HALF_UP),url));
        }
        if(result.isEmpty()) throw new IllegalArgumentException("No matching A-02 geographic records");
        return new Batch(result,List.of(),sources);
    }
}
