/* eslint-disable @typescript-eslint/no-unused-vars */
import { Entity, Column, JoinColumn, OneToOne, ManyToOne, OneToMany, ManyToMany, JoinTable } from 'typeorm';
import { BaseEntity } from './base/base.entity';

/**
 * A Taxonomy.
 */
@Entity('temp_taxonomy')
export class Taxonomy extends BaseEntity {
    @Column({ type: 'bigint', name: 'npi' })
    npi: number;

    @Column({ name: 'taxonomy_new', nullable: true })
    taxonomyNew: string;

    @Column({ name: 'label_new', nullable: true })
    labelNew: string;

    @Column({ name: 'org_id', nullable: true })
    orgId: string;

    // jhipster-needle-entity-add-field - JHipster will add fields here, do not remove
}
