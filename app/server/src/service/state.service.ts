import { Injectable, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindManyOptions, FindOneOptions, Like } from 'typeorm';
import { StateDTO }  from '../service/dto/state.dto';
import { StateMapper }  from '../service/mapper/state.mapper';
import { StateRepository } from '../repository/state.repository';

const relationshipNames = [];
    relationshipNames.push('region');


@Injectable()
export class StateService {
    logger = new Logger('StateService');

    constructor(@InjectRepository(StateRepository) private stateRepository: StateRepository) {}

      async findById(id: number): Promise<StateDTO | undefined> {
        const options = { relations: relationshipNames };
        const result = await this.stateRepository.findOne(id, options);
        return StateMapper.fromEntityToDTO(result);
      }

      async findByFields(options: FindOneOptions<StateDTO>): Promise<StateDTO | undefined> {
        const result = await this.stateRepository.findOne(options);
        return StateMapper.fromEntityToDTO(result);
      }

      async findAndCount(options: FindManyOptions<StateDTO>): Promise<[StateDTO[], number]> {
        options.relations = relationshipNames;
        const resultList = await this.stateRepository.findAndCount(options);
        const stateDTO: StateDTO[] = [];
        if (resultList && resultList[0]) {
            resultList[0].forEach(state => stateDTO.push(StateMapper.fromEntityToDTO(state)));
            resultList[0] = stateDTO;
        }
        return resultList;
      }

      async findByName(options: FindManyOptions<StateDTO>, stateName): Promise<[StateDTO[], number]> {
        options.relations = relationshipNames;
        options.where = stateName ? { name: Like(`%${stateName}%`) } : {}
        const resultList = await this.stateRepository.findAndCount(options);
        const stateDTO: StateDTO[] = [];
        if (resultList && resultList[0]) {
            resultList[0].forEach(state => stateDTO.push(StateMapper.fromEntityToDTO(state)));
            resultList[0] = stateDTO;
        }
        return resultList;
      }

      async save(stateDTO: StateDTO, creator?: string): Promise<StateDTO | undefined> {
        const entity = StateMapper.fromDTOtoEntity(stateDTO);
        if (creator) {
            if (!entity.createdBy) {
                entity.createdBy = creator;
            }
            entity.lastModifiedBy = creator;
        }
        const result = await this.stateRepository.save(entity);
        return StateMapper.fromEntityToDTO(result);
      }

      async update(stateDTO: StateDTO, updater?: string): Promise<StateDTO | undefined> {
        const entity = StateMapper.fromDTOtoEntity(stateDTO);
        if (updater) {
            entity.lastModifiedBy = updater;
        }
        const result = await this.stateRepository.save(entity);
        return StateMapper.fromEntityToDTO(result);
      }

      async deleteById(id: number): Promise<void | undefined> {
        await this.stateRepository.delete(id);
        const entityFind = await this.findById(id);
        if (entityFind) {
          throw new HttpException('Error, entity not deleted!', HttpStatus.NOT_FOUND);
        }
        return;
      }

}
