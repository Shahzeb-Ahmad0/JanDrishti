# Historical census data and provenance

All bundled statistical values are extracted from published government census tables. No Lovable or React demonstration figures are used.

## Sources

- Census 2011 [Primary Census Abstract, India/state/district level](https://censusindia.gov.in/nada/index.php/catalog/6191), table PC11_PCA-SD.
- Census 2001 [Primary Census Abstract](https://censusindia.gov.in/nada/index.php/catalog/20614), table PC01_PCA_TOT, including available state/district files.
- Census 2011 [C-01 religion](https://censusindia.gov.in/nada/index.php/catalog/11361), and linked state-level C-01 tables.
- Census 2001 [C-01 religion](https://censusindia.gov.in/nada/index.php/catalog/21462), and available state-level files.
- Census 1991 [C-9 religion](https://censusindia.gov.in/nada/index.php/catalog/35737), [SC Primary Census Abstract](https://censusindia.gov.in/nada/index.php/catalog/43662), [ST Primary Census Abstract](https://censusindia.gov.in/nada/index.php/catalog/43691).
- Census 2011 [A-01 area and density](https://censusindia.gov.in/nada/index.php/catalog/42526) and [A-02 decadal population variation](https://censusindia.gov.in/nada/index.php/catalog/43333), including available state/district A-02 tables.
- Census 2001 [A-01 area and density](https://censusindia.gov.in/nada/index.php/catalog/20028) and [A-02 decadal variation](https://censusindia.gov.in/nada/index.php/catalog/20032).
- MoSPI [Table 1.22 national literacy rates](https://mospi.gov.in/sites/default/files/reports_and_publication/cso_research_and_publication_unit/COSIOIESIOTSDVOL-2/Pages%20from%20educations-1.22%271.23.pdf), citing Census of India.

The exact original URLs, names and SHA-256 checksums of retrieved workbooks are listed in the source manifest in `src/main/resources/census/sources.tsv`. The public API carries the relevant source URL for each statistic group. Inspection fixtures for the original 2011 PCA and national religion workbooks are included with tests.

## Coverage

| Year | Country | States/UTs | Districts | Notes |
|---|---:|---:|---:|---|
| 1991 | 1 | 31 | 452 | C-9 enumerated data excludes Jammu and Kashmir. National literacy from published MoSPI table. District literacy, density and growth coverage unavailable. |
| 2001 | 1 | 35 | 579 | Official PCA and C-01, coverage varies by field and district. The national PCA and C-01 exclude affected subdivisions of Senapati district, Manipur; adjusted national totals may differ. |
| 2011 | 1 | 35 | 640 | PCA, C-01 and A-01; published decadal growth for 531 geographically matched records. |
| 2027 | 0 | 0 | 0 | No results included; awaiting official datasets. |

## Transformations and validation

- The country, state and district codes are normalized as strings with leading zeroes retained; district keys combine state and district codes. The 1991 country key is normalized to 00 from the C-9 India-excluding-J&K row.
- The "All India" 1991/2001 rows carry explicit coverage notes. These figures must not be presented as adjusted full-country totals. Religious percentages always use the denominator reported in the same religious community table.
- Literacy is calculated as literates divided by population aged seven and above, times 100. Rural/urban percentages use the same regional total population. Sex ratio uses females per 1,000 males, rounded to the nearest integer.
- A-01 supplied published density; displayed integer values are rounded half-up from the published density column. A-02 growth uses matching published 2011 or 2001 populations and is rounded to two decimal places. We do not calculate change across incompatible district boundaries.
- SC/ST counts are retained only when officially published. No OBC, general caste or other social group totals are estimated by subtraction.
- Name formatting is normalized for the dashboard and known modern aliases are retained. Census-year boundaries remain distinct.
- Unavailable cells remain null. Inconsistent rural/urban components are omitted. Counts are checked for nonnegativity, totals and matching denominator before database publication.

The optional `tools/rebuild_seed.py` reproduces the normalized historical TSVs from the original workbooks. It requires Python, openpyxl and xlrd only for offline rebuilding. Place the original files using the manifest filenames, with a matching `.url` sidecar for each file, and run the script with that input directory. Java itself requires no Python at runtime.
