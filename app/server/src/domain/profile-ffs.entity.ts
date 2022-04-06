/* eslint-disable @typescript-eslint/no-unused-vars */
import { Entity, Column, JoinColumn, OneToOne, ManyToOne, OneToMany, ManyToMany, JoinTable } from 'typeorm';
import { BaseEntity } from './base/base.entity';

import { Client } from './client.entity';
import { Contract } from './contract.entity';
import { Region } from './region.entity';
import { State } from './state.entity';
import { Specialty } from './specialty.entity';

/**
 * A ProfileFfs.
 */
@Entity('profile_ffs')
export class ProfileFfs extends BaseEntity {
    @Column({ type: 'bigint', name: 'provider_npi' })
    providerNpi: number;

    @Column({ name: 'provider_name', length: 100, nullable: true })
    providerName: string;

    @Column({ name: 'provider_specialty', length: 100, nullable: true })
    providerSpecialty: string;

    @Column({ name: 'provider_cbsa', length: 100, nullable: true })
    providerCbsa: string;

    @Column({ name: 'provider_state', length: 100, nullable: true })
    providerState: string;

    @Column({ type: 'integer', name: 'total_patients', nullable: true })
    totalPatients: number;

    @Column({ type: 'float', name: 'avg_hcc_score', nullable: true })
    avgHccScore: number;

    @Column({ type: 'float', name: 'std_dev_hcc_risk_score', nullable: true })
    stdDevHccRiskScore: number;

    @Column({ type: 'integer', name: 'year' })
    year: number;

    @ManyToOne(type => Client)
    client: Client;

    @ManyToOne(type => Contract)
    contract: Contract;

    @ManyToOne(type => State)
    state: State;

    @ManyToOne(type => Region)
    region: Region;

    @ManyToOne(type => Specialty)
    specialty:  Specialty;
    // jhipster-needle-entity-add-field - JHipster will add fields here, do not remove
}
