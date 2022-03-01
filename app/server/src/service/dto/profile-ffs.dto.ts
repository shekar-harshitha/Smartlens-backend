/* eslint-disable @typescript-eslint/no-unused-vars */
import { ApiModelProperty } from '@nestjs/swagger';
import { IsNotEmpty, MinLength, MaxLength, Length, Min, Max, Matches } from 'class-validator';
import { BaseDTO } from './base.dto';




/**
 * A ProfileFfsDTO object.
 */
export class ProfileFfsDTO extends BaseDTO {

            @IsNotEmpty()
            @ApiModelProperty({description: 'providerNpi field'})
        providerNpi: number;

            @MaxLength(100)
            @ApiModelProperty({description: 'providerName field', required: false})
        providerName: string;

            @MaxLength(100)
            @ApiModelProperty({description: 'providerSpecialty field', required: false})
        providerSpecialty: string;

            @MaxLength(100)
            @ApiModelProperty({description: 'providerCbsa field', required: false})
        providerCbsa: string;

            @MaxLength(100)
            @ApiModelProperty({description: 'providerState field', required: false})
        providerState: string;

            @Max(1000)
            @ApiModelProperty({description: 'totalPatients field', required: false})
        totalPatients: number;

            @Max(1000)
            @ApiModelProperty({description: 'avgHccScore field', required: false})
        avgHccScore: number;

            @Max(1000)
            @ApiModelProperty({description: 'stdDevHccRiskScore field', required: false})
        stdDevHccRiskScore: number;

            @IsNotEmpty()
    @Min(4)
    @Max(4)
            @ApiModelProperty({description: 'year field'})
        year: number;


        // jhipster-needle-entity-add-field - JHipster will add fields here, do not remove

    }
