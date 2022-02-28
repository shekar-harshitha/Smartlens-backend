import { Injectable, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindManyOptions, FindOneOptions } from 'typeorm';
import { TaxonomyDTO }  from '../service/dto/taxonomy.dto';
import { TaxonomyMapper }  from '../service/mapper/taxonomy.mapper';
import { TaxonomyRepository } from '../repository/taxonomy.repository';

const relationshipNames = [];


@Injectable()
export class TaxonomyService {
    logger = new Logger('TaxonomyService');

    constructor(@InjectRepository(TaxonomyRepository) private taxonomyRepository: TaxonomyRepository) {}

      async findById(id: number): Promise<TaxonomyDTO | undefined> {
        const options = { relations: relationshipNames };
        const result = await this.taxonomyRepository.findOne(id, options);
        return TaxonomyMapper.fromEntityToDTO(result);
      }

      async findByFields(options: FindOneOptions<TaxonomyDTO>): Promise<TaxonomyDTO | undefined> {
        const result = await this.taxonomyRepository.findOne(options);
        return TaxonomyMapper.fromEntityToDTO(result);
      }

      async findAndCount(options: FindManyOptions<TaxonomyDTO>): Promise<[TaxonomyDTO[], number]> {
        options.relations = relationshipNames;
        const resultList = await this.taxonomyRepository.findAndCount(options);
        const taxonomyDTO: TaxonomyDTO[] = [];
        if (resultList && resultList[0]) {
            resultList[0].forEach(taxonomy => taxonomyDTO.push(TaxonomyMapper.fromEntityToDTO(taxonomy)));
            resultList[0] = taxonomyDTO;
        }
        return resultList;
      }

      async save(taxonomyDTO: TaxonomyDTO, creator?: string): Promise<TaxonomyDTO | undefined> {
        const entity = TaxonomyMapper.fromDTOtoEntity(taxonomyDTO);
        if (creator) {
            if (!entity.createdBy) {
                entity.createdBy = creator;
            }
            entity.lastModifiedBy = creator;
        }
        const result = await this.taxonomyRepository.save(entity);
        return TaxonomyMapper.fromEntityToDTO(result);
      }

      async update(taxonomyDTO: TaxonomyDTO, updater?: string): Promise<TaxonomyDTO | undefined> {
        const entity = TaxonomyMapper.fromDTOtoEntity(taxonomyDTO);
        if (updater) {
            entity.lastModifiedBy = updater;
        }
        const result = await this.taxonomyRepository.save(entity);
        return TaxonomyMapper.fromEntityToDTO(result);
      }

      async deleteById(id: number): Promise<void | undefined> {
        await this.taxonomyRepository.delete(id);
        const entityFind = await this.findById(id);
        if (entityFind) {
          throw new HttpException('Error, entity not deleted!', HttpStatus.NOT_FOUND);
        }
        return;
      }

}
