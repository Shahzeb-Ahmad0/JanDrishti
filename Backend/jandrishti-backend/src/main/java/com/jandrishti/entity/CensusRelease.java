package com.jandrishti.entity;

import com.jandrishti.enums.DatasetCategory;
import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;

@Entity
@Table(name = "census_releases", uniqueConstraints = @UniqueConstraint(columnNames = {"census_year_id", "dataset_category", "source_url"}))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CensusRelease {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "census_year_id", nullable = false)
    private CensusYear censusYear;

    @Enumerated(EnumType.STRING)
    @Column(name = "dataset_category", length = 40, nullable = false)
    private DatasetCategory category;

    @Column(name = "source_url", length = 512, nullable = false)
    private String sourceUrl;

    @Column(nullable = false, length = 450)
    private String title;

    // Available only after a successful transactional import.
    private Instant importedAt;
    private Instant discoveredAt;

    @Column(length = 64)
    private String checksum;

    @Column(length = 1000)
    private String note;
}
