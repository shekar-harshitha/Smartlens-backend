import { Injectable, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindManyOptions, FindOneOptions } from 'typeorm';
import { ClientDTO }  from '../service/dto/client.dto';
import { ClientMapper }  from '../service/mapper/client.mapper';
import { ClientRepository } from '../repository/client.repository';

const relationshipNames = [];


@Injectable()
export class ClientService {
    logger = new Logger('ClientService');

    constructor(@InjectRepository(ClientRepository) private clientRepository: ClientRepository) {}

      async findById(id: number): Promise<ClientDTO | undefined> {
        const options = { relations: relationshipNames };
        const result = await this.clientRepository.findOne(id, options);
        return ClientMapper.fromEntityToDTO(result);
      }

      async findByFields(options: FindOneOptions<ClientDTO>): Promise<ClientDTO | undefined> {
        const result = await this.clientRepository.findOne(options);
        return ClientMapper.fromEntityToDTO(result);
      }

      async findAndCount(options: FindManyOptions<ClientDTO>): Promise<[ClientDTO[], number]> {
        options.relations = relationshipNames;
        const resultList = await this.clientRepository.findAndCount(options);
        const clientDTO: ClientDTO[] = [];
        if (resultList && resultList[0]) {
            resultList[0].forEach(client => clientDTO.push(ClientMapper.fromEntityToDTO(client)));
            resultList[0] = clientDTO;
        }
        return resultList;
      }

      async save(clientDTO: ClientDTO, creator?: string): Promise<ClientDTO | undefined> {
        const entity = ClientMapper.fromDTOtoEntity(clientDTO);
        if (creator) {
            if (!entity.createdBy) {
                entity.createdBy = creator;
            }
            entity.lastModifiedBy = creator;
        }
        const result = await this.clientRepository.save(entity);
        return ClientMapper.fromEntityToDTO(result);
      }

      async update(clientDTO: ClientDTO, updater?: string): Promise<ClientDTO | undefined> {
        const entity = ClientMapper.fromDTOtoEntity(clientDTO);
        if (updater) {
            entity.lastModifiedBy = updater;
        }
        const result = await this.clientRepository.save(entity);
        return ClientMapper.fromEntityToDTO(result);
      }

      async deleteById(id: number): Promise<void | undefined> {
        await this.clientRepository.delete(id);
        const entityFind = await this.findById(id);
        if (entityFind) {
          throw new HttpException('Error, entity not deleted!', HttpStatus.NOT_FOUND);
        }
        return;
      }

}
