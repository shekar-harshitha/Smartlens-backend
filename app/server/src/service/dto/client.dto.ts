/* eslint-disable @typescript-eslint/no-unused-vars */
import { ApiModelProperty } from '@nestjs/swagger';
import { IsNotEmpty, MinLength, MaxLength, Length, Min, Max, Matches } from 'class-validator';
import { BaseDTO } from './base.dto';

import { ContractDTO } from './contract.dto';
import { UserDTO } from './user.dto';

/**
 * A ClientDTO object.
 */
export class ClientDTO extends BaseDTO {
    @IsNotEmpty()
    @MaxLength(100)
    @ApiModelProperty({ description: 'name field' })
    name: string;

    @ApiModelProperty({ type: ContractDTO, isArray: true, description: 'contracts relationship' })
    contracts: ContractDTO[];

    @ApiModelProperty({ type: UserDTO, isArray: true, description: 'users relationship' })
    users: UserDTO[];

    // jhipster-needle-entity-add-field - JHipster will add fields here, do not remove
}
