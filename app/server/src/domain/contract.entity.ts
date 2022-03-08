/* eslint-disable @typescript-eslint/no-unused-vars */
import { Entity, Column, JoinColumn, OneToOne, ManyToOne, OneToMany, ManyToMany, JoinTable} from 'typeorm';
import { BaseEntity } from './base/base.entity';


import { Client } from './client.entity';


/**
 * A Contract.
 */
@Entity('contract')
export class Contract extends BaseEntity  {

    @Column({name: "contract_name", length: 100 })
    contractName: string;

    @Column({name: "contract_id", length: 50 , nullable: true})
    contractId: string;

    @ManyToOne(type => Client)
    client: Client;

    // jhipster-needle-entity-add-field - JHipster will add fields here, do not remove

}
