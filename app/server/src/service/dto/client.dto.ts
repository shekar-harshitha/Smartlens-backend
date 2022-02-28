/* eslint-disable @typescript-eslint/no-unused-vars */
import { ApiModelProperty } from '@nestjs/swagger';
import { IsNotEmpty, MinLength, MaxLength, Length, Min, Max, Matches } from 'class-validator';
import { BaseDTO } from './base.dto';


import { PlanDTO } from './plan.dto';


/**
 * A ClientDTO object.
 */
export class ClientDTO extends BaseDTO {

            @IsNotEmpty()
    @MaxLength(100)
            @ApiModelProperty({description: 'name field'})
        name: string;


         @ApiModelProperty({ type: PlanDTO, isArray: true,description: 'plans relationship'})
        plans: PlanDTO[];

        // jhipster-needle-entity-add-field - JHipster will add fields here, do not remove

    }
