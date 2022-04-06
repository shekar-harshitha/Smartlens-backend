/* eslint-disable @typescript-eslint/no-unused-vars */
import { ApiModelProperty } from '@nestjs/swagger';
import { IsNotEmpty, MinLength, MaxLength, Length, Min, Max, Matches } from 'class-validator';
import { BaseDTO } from './base.dto';

/**
 * A SpecialtyDTO object.
 */
export class SpecialtyDTO extends BaseDTO {
    @IsNotEmpty()
    @MaxLength(100)
    @ApiModelProperty({ description: 'name field' })
    name: string;

    @ApiModelProperty({ example: 'true', description: 'Eligible for risk adjustment', required: true })
    acceptable?: boolean;

    @ApiModelProperty({ example: 'true', description: 'Specialty is Primary Care Physician', required: true })
    isPcp?: boolean;

    @ApiModelProperty({ example: 'false', description: 'Specialty is Specialist', required: true })
    isSpecialist?: boolean;

    // jhipster-needle-entity-add-field - JHipster will add fields here, do not remove
}
