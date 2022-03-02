/* eslint-disable @typescript-eslint/no-unused-vars */
import { Entity, Column, JoinColumn, OneToOne, ManyToOne, OneToMany, ManyToMany, JoinTable} from 'typeorm';
import { BaseEntity } from './base/base.entity';




/**
 * A ClientProvider.
 */
@Entity('client_provider')
export class ClientProvider extends BaseEntity  {


    @Column({type: 'bigint' ,name: "provider_npi" })
    providerNpi: number;


    @Column({name: "contract_name", length: 100 , nullable: true})
    contractName: string;


    // jhipster-needle-entity-add-field - JHipster will add fields here, do not remove

}
