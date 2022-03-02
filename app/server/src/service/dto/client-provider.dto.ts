/* eslint-disable @typescript-eslint/no-unused-vars */
import { ApiModelProperty } from '@nestjs/swagger';
import { IsNotEmpty, MinLength, MaxLength, Length, Min, Max, Matches } from 'class-validator';
import { BaseDTO } from './base.dto';




/**
 * A ClientProviderDTO object.
 */
export class ClientProviderDTO extends BaseDTO {

            @IsNotEmpty()
            @ApiModelProperty({description: 'providerNpi field'})
        providerNpi: number;

            @MaxLength(100)
            @ApiModelProperty({description: 'contractName field', required: false})
        contractName: string;


        // jhipster-needle-entity-add-field - JHipster will add fields here, do not remove

    }
