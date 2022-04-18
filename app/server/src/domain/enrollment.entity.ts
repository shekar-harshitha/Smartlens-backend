/* eslint-disable @typescript-eslint/no-unused-vars */
import { Entity, Column, JoinColumn, OneToOne, ManyToOne, OneToMany, ManyToMany, JoinTable} from 'typeorm';
import { BaseEntity } from './base/base.entity';




/**
 * A Enrollment.
 */
@Entity('temp_enrollment')
export class Enrollment extends BaseEntity  {


    @Column({name: "contract_id", length: 50 , nullable: true})
    contractId: string;

    @Column({type: 'integer' ,name: "enrollment", nullable: true})
    enrollment: number;


    // jhipster-needle-entity-add-field - JHipster will add fields here, do not remove

}
