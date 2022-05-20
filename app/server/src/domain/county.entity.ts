/* eslint-disable @typescript-eslint/no-unused-vars */
import { Entity, Column, JoinColumn, OneToOne, ManyToOne, OneToMany, ManyToMany, JoinTable} from 'typeorm';
import { BaseEntity } from './base/base.entity';

import { State } from './state.entity';

/**
 * A County.
 */
@Entity('county')
export class County extends BaseEntity  {

    @Column({name: "name", length: 100 })
    name: string;

    @ManyToOne(type => State)
    state: State;

    // jhipster-needle-entity-add-field - JHipster will add fields here, do not remove

}
