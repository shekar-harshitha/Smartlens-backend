import { Injectable, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindManyOptions, FindOneOptions } from 'typeorm';
import { EgmNpiNetworkDTO } from './dto/egm-npi-network.dto';
import { EgmNpiNetworkMapper } from './mapper/egm-npi-network.mapper';
import { EgmNpiNetworkRepository } from '../repository/egm-npi-network.repository';

const relationshipNames = [];

@Injectable()
export class EgmNpiNetworkService {
    logger = new Logger('EgmNpiNetworkService');

    constructor(@InjectRepository(EgmNpiNetworkRepository) private egmNpiNetworkRepository: EgmNpiNetworkRepository) {}

    async findById(id: number): Promise<EgmNpiNetworkDTO | undefined> {
        const options = { relations: relationshipNames };
        const result = await this.egmNpiNetworkRepository.findOne(id, options);
        return EgmNpiNetworkMapper.fromEntityToDTO(result);
    }

    async findByFields(options: FindOneOptions<EgmNpiNetworkDTO>): Promise<EgmNpiNetworkDTO | undefined> {
        const result = await this.egmNpiNetworkRepository.findOne(options);
        return EgmNpiNetworkMapper.fromEntityToDTO(result);
    }

    async findAndCount(options: FindManyOptions<EgmNpiNetworkDTO>): Promise<[EgmNpiNetworkDTO[], number]> {
        options.relations = relationshipNames;
        const resultList = await this.egmNpiNetworkRepository.findAndCount(options);
        const egmNpiNetworkDTO: EgmNpiNetworkDTO[] = [];
        if (resultList && resultList[0]) {
            resultList[0].forEach(egmNpiNetwork => egmNpiNetworkDTO.push(EgmNpiNetworkMapper.fromEntityToDTO(egmNpiNetwork)));
            resultList[0] = egmNpiNetworkDTO;
        }
        return resultList;
    }

    async save(egmNpiNetworkDTO: EgmNpiNetworkDTO, creator?: string): Promise<EgmNpiNetworkDTO | undefined> {
        const entity = EgmNpiNetworkMapper.fromDTOtoEntity(egmNpiNetworkDTO);
        if (creator) {
            if (!entity.createdBy) {
                entity.createdBy = creator;
            }
            entity.lastModifiedBy = creator;
        }
        const result = await this.egmNpiNetworkRepository.save(entity);
        return EgmNpiNetworkMapper.fromEntityToDTO(result);
    }

    async update(egmNpiNetworkDTO: EgmNpiNetworkDTO, updater?: string): Promise<EgmNpiNetworkDTO | undefined> {
        const entity = EgmNpiNetworkMapper.fromDTOtoEntity(egmNpiNetworkDTO);
        if (updater) {
            entity.lastModifiedBy = updater;
        }
        const result = await this.egmNpiNetworkRepository.save(entity);
        return EgmNpiNetworkMapper.fromEntityToDTO(result);
    }

    async deleteById(id: number): Promise<void | undefined> {
        await this.egmNpiNetworkRepository.delete(id);
        const entityFind = await this.findById(id);
        if (entityFind) {
            throw new HttpException('Error, entity not deleted!', HttpStatus.NOT_FOUND);
        }
        return;
    }
}
