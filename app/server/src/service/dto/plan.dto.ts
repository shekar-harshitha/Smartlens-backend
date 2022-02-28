/* eslint-disable @typescript-eslint/no-unused-vars */
import { ApiModelProperty } from '@nestjs/swagger';
import { IsNotEmpty, MinLength, MaxLength, Length, Min, Max, Matches } from 'class-validator';
import { BaseDTO } from './base.dto';


import { ClientDTO } from './client.dto';


/**
 * A PlanDTO object.
 */
export class PlanDTO extends BaseDTO {

            @IsNotEmpty()
    @MaxLength(100)
            @ApiModelProperty({description: 'name field'})
        name: string;

            @MaxLength(50)
            @ApiModelProperty({description: 'contractId field', required: false})
        contractId: string;


        @ApiModelProperty({ type: ClientDTO,description: 'client relationship'})
        client: ClientDTO;

        // jhipster-needle-entity-add-field - JHipster will add fields here, do not remove

    }
