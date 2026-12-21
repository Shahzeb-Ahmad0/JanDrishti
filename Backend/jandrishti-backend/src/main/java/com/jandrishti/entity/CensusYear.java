package com.jandrishti.entity;

import com.jandrishti.enums.CensusStatus;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "census_years")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CensusYear {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "census_year", nullable = false, unique = true)
    private Integer year;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private CensusStatus status = CensusStatus.AWAITING_RESULTS;
}