import { Injectable, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindManyOptions, FindOneOptions } from 'typeorm';
import { CountyDTO }  from '../service/dto/county.dto';
import { CountyMapper }  from '../service/mapper/county.mapper';
import { CountyRepository } from '../repository/county.repository';

const relationshipNames = [];
    relationshipNames.push('state');


@Injectable()
export class CountyService {
    logger = new Logger('CountyService');

    constructor(@InjectRepository(CountyRepository) private countyRepository: CountyRepository) {}

      async findById(id: number): Promise<CountyDTO | undefined> {
        const options = { relations: relationshipNames };
        const result = await this.countyRepository.findOne(id, options);
        return CountyMapper.fromEntityToDTO(result);
      }

      async findByFields(options: FindOneOptions<CountyDTO>): Promise<CountyDTO | undefined> {
        const result = await this.countyRepository.findOne(options);
        return CountyMapper.fromEntityToDTO(result);
      }

      async findAndCount(options: FindManyOptions<CountyDTO>): Promise<[CountyDTO[], number]> {
        options.relations = relationshipNames;
        const resultList = await this.countyRepository.findAndCount(options);
        const countyDTO: CountyDTO[] = [];
        if (resultList && resultList[0]) {
            resultList[0].forEach(county => countyDTO.push(CountyMapper.fromEntityToDTO(county)));
            resultList[0] = countyDTO;
        }
        return resultList;
      }

      async save(countyDTO: CountyDTO, creator?: string): Promise<CountyDTO | undefined> {
        const entity = CountyMapper.fromDTOtoEntity(countyDTO);
        if (creator) {
            if (!entity.createdBy) {
                entity.createdBy = creator;
            }
            entity.lastModifiedBy = creator;
        }
        const result = await this.countyRepository.save(entity);
        return CountyMapper.fromEntityToDTO(result);
      }

      async update(countyDTO: CountyDTO, updater?: string): Promise<CountyDTO | undefined> {
        const entity = CountyMapper.fromDTOtoEntity(countyDTO);
        if (updater) {
            entity.lastModifiedBy = updater;
        }
        const result = await this.countyRepository.save(entity);
        return CountyMapper.fromEntityToDTO(result);
      }

      async deleteById(id: number): Promise<void | undefined> {
        await this.countyRepository.delete(id);
        const entityFind = await this.findById(id);
        if (entityFind) {
          throw new HttpException('Error, entity not deleted!', HttpStatus.NOT_FOUND);
        }
        return;
      }

}
