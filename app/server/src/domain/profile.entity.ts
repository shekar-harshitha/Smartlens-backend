/* eslint-disable @typescript-eslint/no-unused-vars */
import { Entity, Column, JoinColumn, OneToOne, ManyToOne, OneToMany, ManyToMany, JoinTable } from 'typeorm';
import { BaseEntity } from './base/base.entity';

import { Client } from './client.entity';
import { Contract } from './contract.entity';
import { County } from './county.entity';
import { State } from './state.entity';
import { Specialty } from './specialty.entity';

/**
 * A Profile.
 */
@Entity('temp_profile_v7')
export class Profile extends BaseEntity {
    @Column({ type: 'bigint', name: 'provider_npi', nullable: true })
    providerNpi: number;

    @Column({ name: 'provider_name', length: 100, nullable: true })
    providerName: string;

    @Column({ name: 'provider_specialty', length: 100, nullable: true })
    providerSpecialty: string;

    @Column({ name: 'provider_cbsa', length: 100, nullable: true })
    providerCbsa: string;

    @Column({ name: 'provider_zip', length: 50, nullable: true })
    providerZip: string;

    @Column({ name: 'provider_city', length: 100, nullable: true })
    providerCity: string;

    @Column({ name: 'provider_county', length: 100, nullable: true })
    providerCounty: string;

    @Column({ name: 'provider_state', length: 100, nullable: true })
    providerState: string;

    @Column({ name: 'contract_org', length: 100, nullable: true })
    contractOrg: string;

    @Column({ name: 'contract_id', length: 50, nullable: true })
    contractId: string;

    @Column({ name: 'contract_name', length: 100, nullable: true })
    contractName: string;

    @Column({ type: 'integer', name: 'total_patients', nullable: true })
    totalPatients: number;

    @Column({ type: 'float', name: 'avg_hcc_score', nullable: true })
    avgHccScore: number;

    @Column({ name: 'plan_type', nullable: false })
    planType: string;

    @Column({ type: 'integer', name: 'year' })
    year: number;
    
    @Column({ name: 'filename', length: 50, nullable: true })
    filename: string;

    @Column({type: 'boolean' ,name: "corrected_hcc", nullable: true})
    correctedHcc: boolean;

    @ManyToOne(type => Client)
    client: Client;

    @ManyToOne(type => Contract)
    contract: Contract;

    @ManyToOne(type => County)
    county: County;

    @ManyToOne(type => State)
    state: State;

    @ManyToOne(type => Specialty)
    specialty:  Specialty;

    // jhipster-needle-entity-add-field - JHipster will add fields here, do not remove
}
