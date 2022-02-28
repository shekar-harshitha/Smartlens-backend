/* eslint-disable @typescript-eslint/no-unused-vars */
import { Entity, Column, JoinColumn, OneToOne, ManyToOne, OneToMany, ManyToMany, JoinTable} from 'typeorm';
import { BaseEntity } from './base/base.entity';


import { Client } from './client.entity';


/**
 * A Plan.
 */
@Entity('plan')
export class Plan extends BaseEntity  {


    @Column({name: "name", length: 100 })
    name: string;


    @Column({name: "contract_id", length: 50 , nullable: true})
    contractId: string;


    @ManyToOne(type => Client)
    client: Client;

    // jhipster-needle-entity-add-field - JHipster will add fields here, do not remove

}
