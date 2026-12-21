package com.jandrishti.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

@Entity
@Table(name = "census_statistics")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CensusStatistics {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "region_id", nullable = false, unique = true)
    private CensusRegion region;

    // Population
    private Long totalPopulation;
    private Long malePopulation;
    private Long femalePopulation;

    // Rural and Urban Population
    private Long ruralPopulation;
    private Long urbanPopulation;

    // Literacy
    @Column(precision = 5, scale = 2)
    private BigDecimal literacy;

    @Column(precision = 5, scale = 2)
    private BigDecimal maleLiteracy;

    @Column(precision = 5, scale = 2)
    private BigDecimal femaleLiteracy;

    // Sex Ratio
    private Integer sexRatio;

    // Population Density
    private Integer populationDensity;

    // Population Growth
    @Column(precision = 9, scale = 2)
    private BigDecimal populationGrowth;

    @Column(length = 800)
    private String populationSourceUrl;

    @Column(length = 800)
    private String literacySourceUrl;

    @Column(length = 800)
    private String densitySourceUrl;

    @Column(length = 800)
    private String growthSourceUrl;
}