import { Injectable, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindManyOptions, FindOneOptions } from 'typeorm';
import { ProfileFfsDTO }  from '../service/dto/profile-ffs.dto';
import { ProfileFfsMapper }  from '../service/mapper/profile-ffs.mapper';
import { ProfileFfsRepository } from '../repository/profile-ffs.repository';

const relationshipNames = [];


@Injectable()
export class ProfileFfsService {
    logger = new Logger('ProfileFfsService');

    constructor(@InjectRepository(ProfileFfsRepository) private profileFfsRepository: ProfileFfsRepository) {}

      async findById(id: number): Promise<ProfileFfsDTO | undefined> {
        const options = { relations: relationshipNames };
        const result = await this.profileFfsRepository.findOne(id, options);
        return ProfileFfsMapper.fromEntityToDTO(result);
      }

      async findByFields(options: FindOneOptions<ProfileFfsDTO>): Promise<ProfileFfsDTO | undefined> {
        const result = await this.profileFfsRepository.findOne(options);
        return ProfileFfsMapper.fromEntityToDTO(result);
      }

      async findAndCount(options: FindManyOptions<ProfileFfsDTO>): Promise<[ProfileFfsDTO[], number]> {
        options.relations = relationshipNames;
        const resultList = await this.profileFfsRepository.findAndCount(options);
        const profileFfsDTO: ProfileFfsDTO[] = [];
        if (resultList && resultList[0]) {
            resultList[0].forEach(profileFfs => profileFfsDTO.push(ProfileFfsMapper.fromEntityToDTO(profileFfs)));
            resultList[0] = profileFfsDTO;
        }
        return resultList;
      }

      async save(profileFfsDTO: ProfileFfsDTO, creator?: string): Promise<ProfileFfsDTO | undefined> {
        const entity = ProfileFfsMapper.fromDTOtoEntity(profileFfsDTO);
        if (creator) {
            if (!entity.createdBy) {
                entity.createdBy = creator;
            }
            entity.lastModifiedBy = creator;
        }
        const result = await this.profileFfsRepository.save(entity);
        return ProfileFfsMapper.fromEntityToDTO(result);
      }

      async update(profileFfsDTO: ProfileFfsDTO, updater?: string): Promise<ProfileFfsDTO | undefined> {
        const entity = ProfileFfsMapper.fromDTOtoEntity(profileFfsDTO);
        if (updater) {
            entity.lastModifiedBy = updater;
        }
        const result = await this.profileFfsRepository.save(entity);
        return ProfileFfsMapper.fromEntityToDTO(result);
      }

      async deleteById(id: number): Promise<void | undefined> {
        await this.profileFfsRepository.delete(id);
        const entityFind = await this.findById(id);
        if (entityFind) {
          throw new HttpException('Error, entity not deleted!', HttpStatus.NOT_FOUND);
        }
        return;
      }

}
