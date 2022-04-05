/* eslint-disable @typescript-eslint/no-unused-vars */
import { ApiModelProperty } from '@nestjs/swagger';
import { IsNotEmpty, MinLength, MaxLength, Length, Min, Max, Matches } from 'class-validator';
import { BaseDTO } from './base.dto';




/**
 * A IcdNpiNetworkDTO object.
 */
export class IcdNpiNetworkDTO extends BaseDTO {

            @IsNotEmpty()
            @ApiModelProperty({description: 'fkProviderId field'})
        fkProviderId: number;

            @MaxLength(30)
            @ApiModelProperty({description: 'icdCode field', required: false})
        icdCode: string;

            @MaxLength(200)
            @ApiModelProperty({description: 'icdDesc field', required: false})
        icdDesc: string;

            @ApiModelProperty({description: 'beneCnt field', required: false})
        beneCnt: number;

            @ApiModelProperty({description: 'claimCnt field', required: false})
        claimCnt: number;

            @Min(4)
    @Max(4)
            @ApiModelProperty({description: 'year field', required: false})
        year: number;

            @MaxLength(100)
            @ApiModelProperty({description: 'orgId field', required: false})
        orgId: string;


        // jhipster-needle-entity-add-field - JHipster will add fields here, do not remove

    }
