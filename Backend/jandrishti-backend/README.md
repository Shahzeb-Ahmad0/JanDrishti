# JanDrishti backend

Independent educational census dashboard using Java 21, Spring Boot 4.2.1, Maven, Spring Data JPA and MySQL.

## Run locally (Windows / IntelliJ)

1. Install or select JDK 21 and make sure MySQL is running.
2. Open this directory as a Maven project and reload Maven dependencies.
3. In the application's IntelliJ run configuration set `DB_PASSWORD` to your MySQL password. If you use a different account, also set `DB_USERNAME`. The default URL creates `jandrishti_db` when the account has permission. Alternatively, create the database in MySQL Workbench before running.
4. Run `JandrishtiBackendApplication`.

The server listens on port 8080 by default. The first startup imports the bundled historical government records into MySQL. Subsequent starts use transactional upserts without adding duplicates. Wait for the "Historical census data loaded" log before requesting dashboard data.

From PowerShell with JDK 21 on PATH:

```powershell
$env:DB_PASSWORD = "your_mysql_password"
.\mvnw.cmd spring-boot:run
```

The app reads `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` and `SERVER_PORT` from the environment. Never commit passwords. The production database user should have only the permissions it needs. The default Hibernate `ddl-auto=update` is for this local development project.

## REST API

Base URL: `http://localhost:8080/api/v1/census`. All endpoints are public and read-only.

| Method and path | Purpose |
|---|---|
| GET /years | Supported years and data availability |
| GET /2011/dashboard | Complete single-year dashboard response |
| GET /2011/regions | All imported country/state/district records |
| GET /2011/region?state=Uttar%20Pradesh | State overview and group statistics |
| GET /2011/region?state=Uttar%20Pradesh&district=Prayagraj | District overview (historical name Allahabad) |
| GET /regions/{id} | Retrieve one specific region by database ID |
| GET /2011/search?q=Prayagraj | Search historical names and known aliases, limited to 50 results |
| GET /2011/religion?state=Uttar%20Pradesh | Religion figures with source-specific denominators |
| GET /2011/caste?state=Uttar%20Pradesh | Published SC/ST statistics |
| GET /2011/education | Education figures by geography |
| GET /history?state=Uttar%20Pradesh | Historical data for that name, with null where absent |
| GET /compare?firstYear=2011&firstState=Uttar%20Pradesh&secondYear=2011&secondState=Bihar | Compare two locations; district parameters optional |
| GET /2027/tracker | Eight categories and their import/publication status |
| GET /2027/sources | Source and import provenance |
| GET /monitor | Most recent official catalogue check status |

Use any supported year (1991, 2001, 2011, 2027). For a national record omit the state parameter. An invalid census year yields HTTP 400. Unmatched geographic records yield HTTP 404. Missing numerical observations have JSON null values. Zero is used only where the source reports zero.

Try opening [2011 dashboard](http://localhost:8080/api/v1/census/2011/dashboard) in your browser after starting the app.

## Frontend integration

The React dashboard ZIP has not been modified. Its demo data still needs to be replaced with API calls. The single-year dashboard response is organized to match the existing frontend: `overview` is keyed by region name (including "All India"), `states` is an array, `districts` is keyed by state name, `religions` and `castes` are keyed by region, and `education` contains `allIndia`, `states`, and `districts`. Each district record also includes religion and caste arrays. Use the region's `coverageNote` and `sources` fields, especially on historical pages. For a year awaiting official data, the region arrays are empty and `status` indicates AWAITING_RESULTS.

```javascript
const { data } = await axios.get(
  `http://localhost:8080/api/v1/census/${year}/dashboard`
);
```

CORS allows local Vite origins (5173, 3000, 4173) by default. Set `CORS_ORIGINS` to comma-separated exact origins for deployment. No public database mutation endpoints or signup/login are necessary for this public dashboard. The scheduled importer is internal.

## Official census data and 2027

See [DATA_SOURCES.md](DATA_SOURCES.md). Historical records are included as normalized TSV files, so users do not need to download them manually or configure an API key. Original source links and SHA-256 hashes are recorded in `src/main/resources/census/sources.tsv`.

The scheduled task checks the ORGI public catalogue every 6 hours (30 seconds after startup). It recognizes official 2027 PCA, C-01, A-01 and A-02 dataset titles, fetches supported Excel workbooks from the Census site, validates the expected headers, location codes and totals, and applies successful imports transactionally. Discovery and import are distinct. Unexpected formats remain pending, and a failed check retains previously imported data. It does not treat gazette notifications, announcements or projections as population results. New 2027 formats and publication coverage cannot be known in advance, so adapters may need changes when real files are released. The schedule is active only while the backend runs. Set `CENSUS_MONITOR_ENABLED=false` to disable network checks or `CENSUS_MONITOR_INTERVAL_MS` to change the interval. No results for 2027 are bundled.

## Tests

```powershell
.\mvnw.cmd test
```

Tests use an isolated H2 database (MySQL compatibility mode), not the user's MySQL data. They verify official totals, original PCA workbook parsing, calculations, API endpoints, invalid year/location handling, historic aliases, 2027 unavailable state and idempotent imports.

## Architecture

`controller → service → repository → entity → MySQL`

The importer and official catalogue monitor handle internal data ingestion. DTO records keep the public JSON contract separate from JPA entities. Geography codes and parent relationships are stored per census year to preserve historical boundaries.
