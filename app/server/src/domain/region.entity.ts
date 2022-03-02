/* eslint-disable @typescript-eslint/no-unused-vars */
import { Entity, Column, JoinColumn, OneToOne, ManyToOne, OneToMany, ManyToMany, JoinTable } from 'typeorm';
import { BaseEntity } from './base/base.entity';

import { State } from './state.entity';

/**
 * A Region.
 */
@Entity('region')
export class Region extends BaseEntity {
    @Column({ name: 'name', length: 100 })
    name: string;

    @OneToMany(
        type => State,
        other => other.region,
    )
    states: State[];

    // jhipster-needle-entity-add-field - JHipster will add fields here, do not remove
}
