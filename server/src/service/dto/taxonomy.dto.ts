/* eslint-disable @typescript-eslint/no-unused-vars */
import { ApiModelProperty } from '@nestjs/swagger';
import { IsNotEmpty, MinLength, MaxLength, Length, Min, Max, Matches } from 'class-validator';
import { BaseDTO } from './base.dto';




/**
 * A TaxonomyDTO object.
 */
export class TaxonomyDTO extends BaseDTO {

            @IsNotEmpty()
            @ApiModelProperty({description: 'npi field'})
        npi: number;

            @ApiModelProperty({description: 'taxonomyNew field', required: false})
        taxonomyNew: string;

            @ApiModelProperty({description: 'labelNew field', required: false})
        labelNew: string;

            @ApiModelProperty({description: 'orgId field', required: false})
        orgId: string;


        // jhipster-needle-entity-add-field - JHipster will add fields here, do not remove

    }
