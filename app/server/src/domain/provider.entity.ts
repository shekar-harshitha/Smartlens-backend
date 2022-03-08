/* eslint-disable @typescript-eslint/no-unused-vars */
import { Entity, Column, JoinColumn, OneToOne, ManyToOne, OneToMany, ManyToMany, JoinTable} from 'typeorm';
import { BaseEntity } from './base/base.entity';




/**
 * A Provider.
 */
@Entity('provider')
export class Provider extends BaseEntity  {

    @Column({type: 'bigint' ,name: "provider_npi" })
    providerNpi: number;

    @Column({name: "contract_id", length: 100 , nullable: true})
    contractId: string;


    // jhipster-needle-entity-add-field - JHipster will add fields here, do not remove

}
