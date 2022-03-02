import { Injectable, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindManyOptions, FindOneOptions, Like } from 'typeorm';
import { ClientProviderDTO }  from '../service/dto/client-provider.dto';
import { ClientProviderMapper }  from '../service/mapper/client-provider.mapper';
import { ClientProviderRepository } from '../repository/client-provider.repository';

const relationshipNames = [];


@Injectable()
export class ClientProviderService {
    logger = new Logger('ClientProviderService');

    constructor(@InjectRepository(ClientProviderRepository) private clientProviderRepository: ClientProviderRepository) {}
      
      async countClientProviders(clientName: string): Promise<any | undefined> {
        let where_condition = clientName ? { contractName: Like(`%${clientName.toUpperCase()}%`) } : {};
        const result = await this.clientProviderRepository.count({where: where_condition});
        return { count: result };
      }

      async findById(id: number): Promise<ClientProviderDTO | undefined> {
        const options = { relations: relationshipNames };
        const result = await this.clientProviderRepository.findOne(id, options);
        return ClientProviderMapper.fromEntityToDTO(result);
      }

      async findByFields(options: FindOneOptions<ClientProviderDTO>): Promise<ClientProviderDTO | undefined> {
        const result = await this.clientProviderRepository.findOne(options);
        return ClientProviderMapper.fromEntityToDTO(result);
      }

      async findAndCount(options: FindManyOptions<ClientProviderDTO>): Promise<[ClientProviderDTO[], number]> {
        options.relations = relationshipNames;
        const resultList = await this.clientProviderRepository.findAndCount(options);
        const clientProviderDTO: ClientProviderDTO[] = [];
        if (resultList && resultList[0]) {
            resultList[0].forEach(clientProvider => clientProviderDTO.push(ClientProviderMapper.fromEntityToDTO(clientProvider)));
            resultList[0] = clientProviderDTO;
        }
        return resultList;
      }

      async save(clientProviderDTO: ClientProviderDTO, creator?: string): Promise<ClientProviderDTO | undefined> {
        const entity = ClientProviderMapper.fromDTOtoEntity(clientProviderDTO);
        if (creator) {
            if (!entity.createdBy) {
                entity.createdBy = creator;
            }
            entity.lastModifiedBy = creator;
        }
        const result = await this.clientProviderRepository.save(entity);
        return ClientProviderMapper.fromEntityToDTO(result);
      }

      async update(clientProviderDTO: ClientProviderDTO, updater?: string): Promise<ClientProviderDTO | undefined> {
        const entity = ClientProviderMapper.fromDTOtoEntity(clientProviderDTO);
        if (updater) {
            entity.lastModifiedBy = updater;
        }
        const result = await this.clientProviderRepository.save(entity);
        return ClientProviderMapper.fromEntityToDTO(result);
      }

      async deleteById(id: number): Promise<void | undefined> {
        await this.clientProviderRepository.delete(id);
        const entityFind = await this.findById(id);
        if (entityFind) {
          throw new HttpException('Error, entity not deleted!', HttpStatus.NOT_FOUND);
        }
        return;
      }

}
