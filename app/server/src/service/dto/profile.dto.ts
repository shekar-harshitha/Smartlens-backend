/* eslint-disable @typescript-eslint/no-unused-vars */
import { ApiModelProperty } from '@nestjs/swagger';
import { IsNotEmpty, MinLength, MaxLength, Length, Min, Max, Matches } from 'class-validator';
import { BaseDTO } from './base.dto';

import { ClientDTO } from './client.dto';
import { ContractDTO } from './contract.dto';
import { CountyDTO } from './county.dto';
import { StateDTO } from './state.dto';
import { SpecialtyDTO } from './specialty.dto';

/**
 * A ProfileDTO object.
 */
export class ProfileDTO extends BaseDTO {
    @IsNotEmpty()
    @ApiModelProperty({ description: 'providerNpi field', required: false })
    providerNpi: number;

    @MaxLength(100)
    @ApiModelProperty({ description: 'providerName field', required: false })
    providerName: string;

    @MaxLength(100)
    @ApiModelProperty({ description: 'providerSpecialty field', required: false })
    providerSpecialty: string;

    @MaxLength(100)
    @ApiModelProperty({ description: 'providerCbsa field', required: false })
    providerCbsa: string;

    @MaxLength(50)
    @ApiModelProperty({ description: 'providerZip field', required: false })
    providerZip: string;

    @MaxLength(100)
    @ApiModelProperty({ description: 'providerCity field', required: false })
    providerCity: string;

    @MaxLength(100)
    @ApiModelProperty({ description: 'providerCounty field', required: false })
    providerCounty: string;

    @MaxLength(100)
    @ApiModelProperty({ description: 'providerState field', required: false })
    providerState: string;

    @MaxLength(100)
    @ApiModelProperty({ description: 'contractOrg field', required: false })
    contractOrg: string;

    @MaxLength(50)
    @ApiModelProperty({ description: 'contractId field', required: false })
    contractId: string;

    @MaxLength(100)
    @ApiModelProperty({ description: 'contractName field' })
    contractName: string;

    @Max(1000)
    @ApiModelProperty({ description: 'totalPatients field', required: false })
    totalPatients: number;

    @Max(1000)
    @ApiModelProperty({ description: 'avgHccScore field', required: false })
    avgHccScore: number;

    @IsNotEmpty()
    @Max(10)
    @ApiModelProperty({ description: 'planType field', required: true  })
    planType: string;

    @IsNotEmpty()
    @Min(4)
    @Max(4)
    @ApiModelProperty({ description: 'year field' })
    year: number;

    @Max(30)
    @ApiModelProperty({ description: 'filename field', required: false  })
    filename: string;

    @ApiModelProperty({description: 'correctedHcc field', required: false})
    correctedHcc: boolean;

    @ApiModelProperty({ type: ClientDTO, description: 'client relationship' })
    client: ClientDTO;

    @ApiModelProperty({ type: ContractDTO, description: 'contract relationship' })
    contract: ContractDTO;

    @ApiModelProperty({ type: CountyDTO, description: 'county relationship' })
    county: CountyDTO;

    @ApiModelProperty({ type: StateDTO, description: 'state relationship' })
    state: StateDTO;

    @ApiModelProperty({ type: SpecialtyDTO, description: 'specialty relationship' })
    specialty: SpecialtyDTO;

    // jhipster-needle-entity-add-field - JHipster will add fields here, do not remove
}
