/* eslint-disable @typescript-eslint/no-unused-vars */
import { ApiModelProperty } from '@nestjs/swagger';
import { IsNotEmpty, MinLength, MaxLength, Length, Min, Max, Matches } from 'class-validator';
import { BaseDTO } from './base.dto';

import { CountyDTO } from './county.dto';
import { RegionDTO } from './region.dto';

/**
 * A StateDTO object.
 */
export class StateDTO extends BaseDTO {
    @IsNotEmpty()
    @MaxLength(100)
    @ApiModelProperty({ description: 'name field' })
    name: string;

    @IsNotEmpty()
    @MaxLength(5)
    @ApiModelProperty({ description: 'abbreviation field' })
    abbreviation: string;

    @ApiModelProperty({ type: CountyDTO, isArray: true,description: 'counties relationship'})
    counties: CountyDTO[];

    @ApiModelProperty({ type: RegionDTO, description: 'region relationship' })
    region: RegionDTO;

    // jhipster-needle-entity-add-field - JHipster will add fields here, do not remove
}
