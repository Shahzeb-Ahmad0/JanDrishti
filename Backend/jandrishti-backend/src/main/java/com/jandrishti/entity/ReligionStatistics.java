package com.jandrishti.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "religion_statistics", uniqueConstraints = @UniqueConstraint(columnNames = {"region_id", "group_name"}))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ReligionStatistics {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "region_id", nullable = false)
    private CensusRegion region;

    @Column(name = "group_name", nullable = false, length = 160)
    private String name;

    private Long population;
    private Long male;
    private Long female;
    // Denominator from the same official table, which can have exclusions.
    private Long basePopulation;

    @Column(length = 800, nullable = false)
    private String sourceUrl;
}
