/* eslint-disable @typescript-eslint/no-unused-vars */
import { ApiModelProperty } from '@nestjs/swagger';
import { IsNotEmpty, MinLength, MaxLength, Length, Min, Max, Matches } from 'class-validator';
import { BaseDTO } from './base.dto';




/**
 * A EnrollmentDTO object.
 */
export class EnrollmentDTO extends BaseDTO {

            @MaxLength(50)
            @ApiModelProperty({description: 'contractId field', required: false})
        contractId: string;

            @ApiModelProperty({description: 'enrollment field', required: false})
        enrollment: number;


        // jhipster-needle-entity-add-field - JHipster will add fields here, do not remove

    }
