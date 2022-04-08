/* eslint-disable @typescript-eslint/no-unused-vars */
import { Entity, Column, JoinColumn, OneToOne, ManyToOne, OneToMany, ManyToMany, JoinTable } from 'typeorm';
import { BaseEntity } from './base/base.entity';

/**
 * A Specialty.
 */
@Entity('specialty')
export class Specialty extends BaseEntity {
    @Column({ name: 'name', length: 100 })
    name: string;

    @Column({ default: true })
    acceptable?: boolean;

    @Column({ default: false })
    isPcp?: boolean;

    @Column({ default: false })
    isSpecialist?: boolean;

    // jhipster-needle-entity-add-field - JHipster will add fields here, do not remove
}
