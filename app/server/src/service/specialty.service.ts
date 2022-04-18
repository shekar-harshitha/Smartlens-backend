import { Injectable, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindManyOptions, FindOneOptions } from 'typeorm';
import { SpecialtyDTO } from '../service/dto/specialty.dto';
import { SpecialtyMapper } from '../service/mapper/specialty.mapper';
import { SpecialtyRepository } from '../repository/specialty.repository';

const relationshipNames = [];

@Injectable()
export class SpecialtyService {
    logger = new Logger('SpecialtyService');

    constructor(@InjectRepository(SpecialtyRepository) private specialtyRepository: SpecialtyRepository) {}

    async findById(id: number): Promise<SpecialtyDTO | undefined> {
        const options = { relations: relationshipNames };
        const result = await this.specialtyRepository.findOne(id, options);
        return SpecialtyMapper.fromEntityToDTO(result);
    }

    async findByFields(options: FindOneOptions<SpecialtyDTO>): Promise<SpecialtyDTO | undefined> {
        const result = await this.specialtyRepository.findOne(options);
        return SpecialtyMapper.fromEntityToDTO(result);
    }

    async findAndCount(options: FindManyOptions<SpecialtyDTO>): Promise<[SpecialtyDTO[], number]> {
        options.relations = relationshipNames;
        options.where = { acceptable: true };
        const resultList = await this.specialtyRepository.findAndCount(options);
        const specialtyDTO: SpecialtyDTO[] = [];
        if (resultList && resultList[0]) {
            resultList[0].forEach(specialty => specialtyDTO.push(SpecialtyMapper.fromEntityToDTO(specialty)));
            resultList[0] = specialtyDTO;
        }
        return resultList;
    }

    async save(specialtyDTO: SpecialtyDTO, creator?: string): Promise<SpecialtyDTO | undefined> {
        const entity = SpecialtyMapper.fromDTOtoEntity(specialtyDTO);
        if (creator) {
            if (!entity.createdBy) {
                entity.createdBy = creator;
            }
            entity.lastModifiedBy = creator;
        }
        const result = await this.specialtyRepository.save(entity);
        return SpecialtyMapper.fromEntityToDTO(result);
    }

    async update(specialtyDTO: SpecialtyDTO, updater?: string): Promise<SpecialtyDTO | undefined> {
        const entity = SpecialtyMapper.fromDTOtoEntity(specialtyDTO);
        if (updater) {
            entity.lastModifiedBy = updater;
        }
        const result = await this.specialtyRepository.save(entity);
        return SpecialtyMapper.fromEntityToDTO(result);
    }

    async deleteById(id: number): Promise<void | undefined> {
        await this.specialtyRepository.delete(id);
        const entityFind = await this.findById(id);
        if (entityFind) {
            throw new HttpException('Error, entity not deleted!', HttpStatus.NOT_FOUND);
        }
        return;
    }
}
