/* eslint-disable @typescript-eslint/no-unused-vars */
import { ApiModelProperty } from '@nestjs/swagger';
import { IsNotEmpty, MinLength, MaxLength, Length, Min, Max, Matches } from 'class-validator';
import { BaseDTO } from './base.dto';


import { StateDTO } from './state.dto';


/**
 * A RegionDTO object.
 */
export class RegionDTO extends BaseDTO {

            @IsNotEmpty()
    @MaxLength(100)
            @ApiModelProperty({description: 'name field'})
        name: string;


         @ApiModelProperty({ type: StateDTO, isArray: true,description: 'states relationship'})
        states: StateDTO[];

        // jhipster-needle-entity-add-field - JHipster will add fields here, do not remove

    }
