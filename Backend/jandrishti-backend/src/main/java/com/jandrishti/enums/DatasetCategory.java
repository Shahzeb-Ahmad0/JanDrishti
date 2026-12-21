package com.jandrishti.enums;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum DatasetCategory {
    POPULATION("Population", "Total, male and female population"),
    RELIGION("Religion", "Religion-wise population and percentage"),
    CASTE("Caste & Social Groups", "Officially published social group statistics"),
    EDUCATION("Education", "Overall, male and female literacy rates"),
    RURAL_URBAN("Rural & Urban", "Rural and urban population distribution"),
    SEX_RATIO("Sex Ratio", "Females per 1,000 males"),
    DENSITY("Population Density", "People per square kilometre"),
    GROWTH("Population Growth", "Growth compared with the previous census");

    private final String label;
    private final String description;
}
