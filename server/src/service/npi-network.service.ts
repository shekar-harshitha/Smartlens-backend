import { Injectable, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindManyOptions, FindOneOptions } from 'typeorm';
import { NpiNetworkDTO }  from '../service/dto/npi-network.dto';
import { NpiNetworkMapper }  from '../service/mapper/npi-network.mapper';
import { NpiNetworkRepository } from '../repository/npi-network.repository';

const relationshipNames = [];


@Injectable()
export class NpiNetworkService {
    logger = new Logger('NpiNetworkService');

    constructor(@InjectRepository(NpiNetworkRepository) private npiNetworkRepository: NpiNetworkRepository) {}

      async findById(id: number): Promise<NpiNetworkDTO | undefined> {
        const options = { relations: relationshipNames };
        const result = await this.npiNetworkRepository.findOne(id, options);
        return NpiNetworkMapper.fromEntityToDTO(result);
      }

      async findByFields(options: FindOneOptions<NpiNetworkDTO>): Promise<NpiNetworkDTO | undefined> {
        const result = await this.npiNetworkRepository.findOne(options);
        return NpiNetworkMapper.fromEntityToDTO(result);
      }

      async findAndCount(options: FindManyOptions<NpiNetworkDTO>): Promise<[NpiNetworkDTO[], number]> {
        options.relations = relationshipNames;
        const resultList = await this.npiNetworkRepository.findAndCount(options);
        const npiNetworkDTO: NpiNetworkDTO[] = [];
        if (resultList && resultList[0]) {
            resultList[0].forEach(npiNetwork => npiNetworkDTO.push(NpiNetworkMapper.fromEntityToDTO(npiNetwork)));
            resultList[0] = npiNetworkDTO;
        }
        return resultList;
      }

      async save(npiNetworkDTO: NpiNetworkDTO, creator?: string): Promise<NpiNetworkDTO | undefined> {
        const entity = NpiNetworkMapper.fromDTOtoEntity(npiNetworkDTO);
        if (creator) {
            if (!entity.createdBy) {
                entity.createdBy = creator;
            }
            entity.lastModifiedBy = creator;
        }
        const result = await this.npiNetworkRepository.save(entity);
        return NpiNetworkMapper.fromEntityToDTO(result);
      }

      async update(npiNetworkDTO: NpiNetworkDTO, updater?: string): Promise<NpiNetworkDTO | undefined> {
        const entity = NpiNetworkMapper.fromDTOtoEntity(npiNetworkDTO);
        if (updater) {
            entity.lastModifiedBy = updater;
        }
        const result = await this.npiNetworkRepository.save(entity);
        return NpiNetworkMapper.fromEntityToDTO(result);
      }

      async deleteById(id: number): Promise<void | undefined> {
        await this.npiNetworkRepository.delete(id);
        const entityFind = await this.findById(id);
        if (entityFind) {
          throw new HttpException('Error, entity not deleted!', HttpStatus.NOT_FOUND);
        }
        return;
      }

}
