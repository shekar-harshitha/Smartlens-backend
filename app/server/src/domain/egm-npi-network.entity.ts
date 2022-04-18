/* eslint-disable @typescript-eslint/no-unused-vars */
import { Entity, Column, JoinColumn, OneToOne, ManyToOne, OneToMany, ManyToMany, JoinTable } from 'typeorm';
import { BaseEntity } from './base/base.entity';

/**
 * An EgmNpiNetwork.
 */
@Entity('temp_egm_npi_network')
export class EgmNpiNetwork extends BaseEntity {
    @Column({ type: 'bigint', name: 'fk_provider_id', nullable: true })
    fkProviderId: number;

    @Column({ name: 'episode_description', nullable: true })
    episodeDescription: string;

    @Column({ type: 'integer', name: 'num_episodes', nullable: true })
    numEpisodes: number;

    @Column({ type: 'float', name: 'avg_hcc_score', nullable: true })
    avgHccScore: number;

    @Column({ name: 'org_id', nullable: true })
    orgId: string;

    // jhipster-needle-entity-add-field - JHipster will add fields here, do not remove
}
