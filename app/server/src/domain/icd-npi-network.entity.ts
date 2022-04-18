/* eslint-disable @typescript-eslint/no-unused-vars */
import { Entity, Column, JoinColumn, OneToOne, ManyToOne, OneToMany, ManyToMany, JoinTable} from 'typeorm';
import { BaseEntity } from './base/base.entity';


/**
 * A IcdNpiNetwork.
 */
@Entity('temp_icd_npi_network')
export class IcdNpiNetwork extends BaseEntity  {


    @Column({type: 'bigint', name: "fk_provider_id" })
    fkProviderId: number;


    @Column({name: "icd_code", length: 30, nullable: true})
    icdCode: string;


    @Column({name: "icd_desc", length: 200, nullable: true})
    icdDesc: string;

    @Column({type: 'integer', name: "bene_cnt", nullable: true})
    beneCnt: number;

    @Column({type: 'integer', name: "claim_cnt", nullable: true})
    claimCnt: number;


    @Column({type: 'integer', name: "year", nullable: true})
    year: number;


    @Column({name: "org_id", length: 100, nullable: true})
    orgId: string;


    // jhipster-needle-entity-add-field - JHipster will add fields here, do not remove

}
