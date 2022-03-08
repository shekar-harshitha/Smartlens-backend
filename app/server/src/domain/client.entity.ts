/* eslint-disable @typescript-eslint/no-unused-vars */
import { Entity, Column, JoinColumn, OneToOne, ManyToOne, OneToMany, ManyToMany, JoinTable } from 'typeorm';
import { BaseEntity } from './base/base.entity';

import { Contract } from './contract.entity';
import { User } from './user.entity';

/**
 * A Client.
 */
@Entity('client')
export class Client extends BaseEntity {
    @Column({ name: 'name', length: 100 })
    name: string;

    @OneToMany(type => Contract, other => other.client)
    contracts: Contract[];

    @OneToMany(
        type => User,
        other => other.client,
    )
    users: User[];

    // jhipster-needle-entity-add-field - JHipster will add fields here, do not remove
}
