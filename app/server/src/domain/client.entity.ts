/* eslint-disable @typescript-eslint/no-unused-vars */
import { Entity, Column, JoinColumn, OneToOne, ManyToOne, OneToMany, ManyToMany, JoinTable } from 'typeorm';
import { BaseEntity } from './base/base.entity';

import { Plan } from './plan.entity';
import { User } from './user.entity';

/**
 * A Client.
 */
@Entity('client')
export class Client extends BaseEntity {
    @Column({ name: 'name', length: 100 })
    name: string;

    @OneToMany(
        type => Plan,
        other => other.client,
    )
    plans: Plan[];

    @OneToMany(
        type => User,
        other => other.client,
    )
    users: User[];

    // jhipster-needle-entity-add-field - JHipster will add fields here, do not remove
}
