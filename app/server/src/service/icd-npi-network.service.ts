import { Injectable, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindManyOptions, FindOneOptions } from 'typeorm';
import { IcdNpiNetworkDTO }  from '../service/dto/icd-npi-network.dto';
import { IcdNpiNetworkMapper }  from '../service/mapper/icd-npi-network.mapper';
import { IcdNpiNetworkRepository } from '../repository/icd-npi-network.repository';

const relationshipNames = [];


@Injectable()
export class IcdNpiNetworkService {
    logger = new Logger('IcdNpiNetworkService');

    constructor(@InjectRepository(IcdNpiNetworkRepository) private icdNpiNetworkRepository: IcdNpiNetworkRepository) {}

      async findById(id: number): Promise<IcdNpiNetworkDTO | undefined> {
        const options = { relations: relationshipNames };
        const result = await this.icdNpiNetworkRepository.findOne(id, options);
        return IcdNpiNetworkMapper.fromEntityToDTO(result);
      }

      async findByFields(options: FindOneOptions<IcdNpiNetworkDTO>): Promise<IcdNpiNetworkDTO | undefined> {
        const result = await this.icdNpiNetworkRepository.findOne(options);
        return IcdNpiNetworkMapper.fromEntityToDTO(result);
      }

      async findAndCount(options: FindManyOptions<IcdNpiNetworkDTO>): Promise<[IcdNpiNetworkDTO[], number]> {
        options.relations = relationshipNames;
        const resultList = await this.icdNpiNetworkRepository.findAndCount(options);
        const icdNpiNetworkDTO: IcdNpiNetworkDTO[] = [];
        if (resultList && resultList[0]) {
            resultList[0].forEach(icdNpiNetwork => icdNpiNetworkDTO.push(IcdNpiNetworkMapper.fromEntityToDTO(icdNpiNetwork)));
            resultList[0] = icdNpiNetworkDTO;
        }
        return resultList;
      }

      async save(icdNpiNetworkDTO: IcdNpiNetworkDTO, creator?: string): Promise<IcdNpiNetworkDTO | undefined> {
        const entity = IcdNpiNetworkMapper.fromDTOtoEntity(icdNpiNetworkDTO);
        if (creator) {
            if (!entity.createdBy) {
                entity.createdBy = creator;
            }
            entity.lastModifiedBy = creator;
        }
        const result = await this.icdNpiNetworkRepository.save(entity);
        return IcdNpiNetworkMapper.fromEntityToDTO(result);
      }

      async update(icdNpiNetworkDTO: IcdNpiNetworkDTO, updater?: string): Promise<IcdNpiNetworkDTO | undefined> {
        const entity = IcdNpiNetworkMapper.fromDTOtoEntity(icdNpiNetworkDTO);
        if (updater) {
            entity.lastModifiedBy = updater;
        }
        const result = await this.icdNpiNetworkRepository.save(entity);
        return IcdNpiNetworkMapper.fromEntityToDTO(result);
      }

      async deleteById(id: number): Promise<void | undefined> {
        await this.icdNpiNetworkRepository.delete(id);
        const entityFind = await this.findById(id);
        if (entityFind) {
          throw new HttpException('Error, entity not deleted!', HttpStatus.NOT_FOUND);
        }
        return;
      }

}
