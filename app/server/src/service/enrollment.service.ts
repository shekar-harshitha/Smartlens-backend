import { Injectable, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindManyOptions, FindOneOptions } from 'typeorm';
import { EnrollmentDTO }  from '../service/dto/enrollment.dto';
import { EnrollmentMapper }  from '../service/mapper/enrollment.mapper';
import { EnrollmentRepository } from '../repository/enrollment.repository';

const relationshipNames = [];


@Injectable()
export class EnrollmentService {
    logger = new Logger('EnrollmentService');

    constructor(@InjectRepository(EnrollmentRepository) private enrollmentRepository: EnrollmentRepository) {}

      async findById(id: number): Promise<EnrollmentDTO | undefined> {
        const options = { relations: relationshipNames };
        const result = await this.enrollmentRepository.findOne(id, options);
        return EnrollmentMapper.fromEntityToDTO(result);
      }

      async findByFields(options: FindOneOptions<EnrollmentDTO>): Promise<EnrollmentDTO | undefined> {
        const result = await this.enrollmentRepository.findOne(options);
        return EnrollmentMapper.fromEntityToDTO(result);
      }

      async findAndCount(options: FindManyOptions<EnrollmentDTO>): Promise<[EnrollmentDTO[], number]> {
        options.relations = relationshipNames;
        const resultList = await this.enrollmentRepository.findAndCount(options);
        const enrollmentDTO: EnrollmentDTO[] = [];
        if (resultList && resultList[0]) {
            resultList[0].forEach(enrollment => enrollmentDTO.push(EnrollmentMapper.fromEntityToDTO(enrollment)));
            resultList[0] = enrollmentDTO;
        }
        return resultList;
      }

      async save(enrollmentDTO: EnrollmentDTO, creator?: string): Promise<EnrollmentDTO | undefined> {
        const entity = EnrollmentMapper.fromDTOtoEntity(enrollmentDTO);
        if (creator) {
            if (!entity.createdBy) {
                entity.createdBy = creator;
            }
            entity.lastModifiedBy = creator;
        }
        const result = await this.enrollmentRepository.save(entity);
        return EnrollmentMapper.fromEntityToDTO(result);
      }

      async update(enrollmentDTO: EnrollmentDTO, updater?: string): Promise<EnrollmentDTO | undefined> {
        const entity = EnrollmentMapper.fromDTOtoEntity(enrollmentDTO);
        if (updater) {
            entity.lastModifiedBy = updater;
        }
        const result = await this.enrollmentRepository.save(entity);
        return EnrollmentMapper.fromEntityToDTO(result);
      }

      async deleteById(id: number): Promise<void | undefined> {
        await this.enrollmentRepository.delete(id);
        const entityFind = await this.findById(id);
        if (entityFind) {
          throw new HttpException('Error, entity not deleted!', HttpStatus.NOT_FOUND);
        }
        return;
      }

}
