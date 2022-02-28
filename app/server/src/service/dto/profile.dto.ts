/* eslint-disable @typescript-eslint/no-unused-vars */
import { ApiModelProperty } from '@nestjs/swagger';
import { IsNotEmpty, MinLength, MaxLength, Length, Min, Max, Matches } from 'class-validator';
import { BaseDTO } from './base.dto';




/**
 * A ProfileDTO object.
 */
export class ProfileDTO extends BaseDTO {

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

            @MaxLength(100)
            @ApiModelProperty({description: 'contractOrg field', required: false})
        contractOrg: string;

            @MaxLength(50)
            @ApiModelProperty({description: 'contractId field', required: false})
        contractId: string;

            @IsNotEmpty()
    @MaxLength(100)
            @ApiModelProperty({description: 'contractName field'})
        contractName: string;

            @Max(1000)
            @ApiModelProperty({description: 'totalPatients field', required: false})
        totalPatients: number;

            @Max(1000)
            @ApiModelProperty({description: 'avgHccScore field', required: false})
        avgHccScore: number;

            @IsNotEmpty()
    @Max(1000)
            @ApiModelProperty({description: 'planType field'})
        planType: string;

            @IsNotEmpty()
    @Min(4)
    @Max(4)
            @ApiModelProperty({description: 'year field'})
        year: number;


        // jhipster-needle-entity-add-field - JHipster will add fields here, do not remove

    }
