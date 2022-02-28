import { Injectable, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindManyOptions, FindOneOptions } from 'typeorm';
import { PlanDTO }  from '../service/dto/plan.dto';
import { PlanMapper }  from '../service/mapper/plan.mapper';
import { PlanRepository } from '../repository/plan.repository';

const relationshipNames = [];
    relationshipNames.push('client');


@Injectable()
export class PlanService {
    logger = new Logger('PlanService');

    constructor(@InjectRepository(PlanRepository) private planRepository: PlanRepository) {}

      async findById(id: number): Promise<PlanDTO | undefined> {
        const options = { relations: relationshipNames };
        const result = await this.planRepository.findOne(id, options);
        return PlanMapper.fromEntityToDTO(result);
      }

      async findByFields(options: FindOneOptions<PlanDTO>): Promise<PlanDTO | undefined> {
        const result = await this.planRepository.findOne(options);
        return PlanMapper.fromEntityToDTO(result);
      }

      async findAndCount(options: FindManyOptions<PlanDTO>): Promise<[PlanDTO[], number]> {
        options.relations = relationshipNames;
        const resultList = await this.planRepository.findAndCount(options);
        const planDTO: PlanDTO[] = [];
        if (resultList && resultList[0]) {
            resultList[0].forEach(plan => planDTO.push(PlanMapper.fromEntityToDTO(plan)));
            resultList[0] = planDTO;
        }
        return resultList;
      }

      async save(planDTO: PlanDTO, creator?: string): Promise<PlanDTO | undefined> {
        const entity = PlanMapper.fromDTOtoEntity(planDTO);
        if (creator) {
            if (!entity.createdBy) {
                entity.createdBy = creator;
            }
            entity.lastModifiedBy = creator;
        }
        const result = await this.planRepository.save(entity);
        return PlanMapper.fromEntityToDTO(result);
      }

      async update(planDTO: PlanDTO, updater?: string): Promise<PlanDTO | undefined> {
        const entity = PlanMapper.fromDTOtoEntity(planDTO);
        if (updater) {
            entity.lastModifiedBy = updater;
        }
        const result = await this.planRepository.save(entity);
        return PlanMapper.fromEntityToDTO(result);
      }

      async deleteById(id: number): Promise<void | undefined> {
        await this.planRepository.delete(id);
        const entityFind = await this.findById(id);
        if (entityFind) {
          throw new HttpException('Error, entity not deleted!', HttpStatus.NOT_FOUND);
        }
        return;
      }

}
