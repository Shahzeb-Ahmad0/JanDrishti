package com.jandrishti.entity;

import com.jandrishti.enums.RegionType;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "census_regions"
        , uniqueConstraints = {@UniqueConstraint(columnNames = {"census_year_id",
                                "region_type",
                                "region_code"
                        }
                )
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CensusRegion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    private String currentName;

    @Column(length = 1000)
    private String coverageNote;

    @Column(name = "region_code", nullable = false)
    private String regionCode;

    @Enumerated(EnumType.STRING)
    @Column(name = "region_type", nullable = false)
    private RegionType regionType;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "census_year_id", nullable = false)
    private CensusYear censusYear;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "parent_id")
    private CensusRegion parent;
}