import { Injectable, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindManyOptions, FindOneOptions } from 'typeorm';
import { ProviderDTO }  from '../service/dto/provider.dto';
import { ProviderMapper }  from '../service/mapper/provider.mapper';
import { ProviderRepository } from '../repository/provider.repository';

const relationshipNames = [];


@Injectable()
export class ProviderService {
    logger = new Logger('ProviderService');

    constructor(@InjectRepository(ProviderRepository) private providerRepository: ProviderRepository) {}

      async findById(id: number): Promise<ProviderDTO | undefined> {
        const options = { relations: relationshipNames };
        const result = await this.providerRepository.findOne(id, options);
        return ProviderMapper.fromEntityToDTO(result);
      }

      async findByFields(options: FindOneOptions<ProviderDTO>): Promise<ProviderDTO | undefined> {
        const result = await this.providerRepository.findOne(options);
        return ProviderMapper.fromEntityToDTO(result);
      }

      async findAndCount(options: FindManyOptions<ProviderDTO>): Promise<[ProviderDTO[], number]> {
        options.relations = relationshipNames;
        const resultList = await this.providerRepository.findAndCount(options);
        const providerDTO: ProviderDTO[] = [];
        if (resultList && resultList[0]) {
            resultList[0].forEach(provider => providerDTO.push(ProviderMapper.fromEntityToDTO(provider)));
            resultList[0] = providerDTO;
        }
        return resultList;
      }

      async save(providerDTO: ProviderDTO, creator?: string): Promise<ProviderDTO | undefined> {
        const entity = ProviderMapper.fromDTOtoEntity(providerDTO);
        if (creator) {
            if (!entity.createdBy) {
                entity.createdBy = creator;
            }
            entity.lastModifiedBy = creator;
        }
        const result = await this.providerRepository.save(entity);
        return ProviderMapper.fromEntityToDTO(result);
      }

      async update(providerDTO: ProviderDTO, updater?: string): Promise<ProviderDTO | undefined> {
        const entity = ProviderMapper.fromDTOtoEntity(providerDTO);
        if (updater) {
            entity.lastModifiedBy = updater;
        }
        const result = await this.providerRepository.save(entity);
        return ProviderMapper.fromEntityToDTO(result);
      }

      async deleteById(id: number): Promise<void | undefined> {
        await this.providerRepository.delete(id);
        const entityFind = await this.findById(id);
        if (entityFind) {
          throw new HttpException('Error, entity not deleted!', HttpStatus.NOT_FOUND);
        }
        return;
      }

}
