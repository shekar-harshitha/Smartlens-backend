/* eslint-disable @typescript-eslint/no-unused-vars */
import { Entity, Column, JoinColumn, OneToOne, ManyToOne, OneToMany, ManyToMany, JoinTable } from 'typeorm';
import { BaseEntity } from './base/base.entity';

import { County } from './county.entity';
import { Region } from './region.entity';

/**
 * A State.
 */
@Entity('state')
export class State extends BaseEntity {
    @Column({ name: 'name', length: 100 })
    name: string;

    @Column({ name: 'abbreviation', length: 5 })
    abbreviation: string;

    @OneToMany(type => County, other => other.state)
    counties: County[];

    @ManyToOne(type => Region)
    region: Region;

    // jhipster-needle-entity-add-field - JHipster will add fields here, do not remove
}
