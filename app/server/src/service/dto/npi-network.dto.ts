/* eslint-disable @typescript-eslint/no-unused-vars */
import { ApiModelProperty } from '@nestjs/swagger';
import { IsNotEmpty, MinLength, MaxLength, Length, Min, Max, Matches } from 'class-validator';
import { BaseDTO } from './base.dto';




/**
 * A NpiNetworkDTO object.
 */
export class NpiNetworkDTO extends BaseDTO {

            @ApiModelProperty({description: 'fkProviderId field', required: false})
        fkProviderId: number;

            @ApiModelProperty({description: 'episodeDescription field', required: false})
        episodeDescription: string;

            @Max(1000)
            @ApiModelProperty({description: 'numEpisodes field', required: false})
        numEpisodes: number;

            @Max(1000)
            @ApiModelProperty({description: 'avgHccScore field', required: false})
        avgHccScore: number;

            @ApiModelProperty({description: 'orgId field', required: false})
        orgId: string;


        // jhipster-needle-entity-add-field - JHipster will add fields here, do not remove

    }
