import { Injectable, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindManyOptions, FindOneOptions, Like } from 'typeorm';
import { ProfileDTO } from '../service/dto/profile.dto';
import { ProfileMapper } from '../service/mapper/profile.mapper';
import { ProfileRepository } from '../repository/profile.repository';

const relationshipNames = [];

@Injectable()
export class ProfileService {
    logger = new Logger('ProfileService');

    constructor(@InjectRepository(ProfileRepository) private profileRepository: ProfileRepository) {}

    async findById(id: number): Promise<ProfileDTO | undefined> {
        const options = { relations: relationshipNames };
        const result = await this.profileRepository.findOne(id, options);
        return ProfileMapper.fromEntityToDTO(result);
    }

    async getDistinctContracts(): Promise<any[]> {
        const resultList = await this.profileRepository.findDistinctContracts();
        return resultList;
    }

    async findDistinctContractsByClient(clientName: string): Promise<any[]> {
        const resultList = await this.profileRepository.findDistinctContractsByClientUsingView(clientName);
        return resultList;
    }

    async findContractRaf(clientName: string, contractId: string, isPCP: string, isSpecialist: string): Promise<any> {
        const result = await this.profileRepository.findContractRaf(clientName, contractId, isPCP, isSpecialist);
        return result;
    }

    async findAvgHccScores(clientName: string, isPCP: string, isSpecialist: string): Promise<any[]> {
        const resultList = await this.profileRepository.findAvgHccScores(clientName, isPCP, isSpecialist);
        return resultList;
    }

    async getClientRiskOfAuditTableData(
        clientName: string,
        contractId: string,
        providerSpecialty: string,
        region: string,
        providerState: string, 
        isPCP: string, 
        isSpecialist: string
    ): Promise<any> {
        const result = await this.profileRepository.getContractRiskOfAuditTableData(
            clientName,
            contractId,
            providerSpecialty,
            region,
            providerState,
            isPCP,
            isSpecialist
        );
        return result;
    }

    async getClientPotentialRevenueTableData(
        clientName: string,
        contractId: string,
        providerSpecialty: string,
        region: string,
        providerState: string, 
        isPCP: string, 
        isSpecialist: string
    ): Promise<any> {
        const result = await this.profileRepository.getContractPotentialRevenueTableData(
            clientName,
            contractId,
            providerSpecialty,
            region,
            providerState, 
            isPCP, 
            isSpecialist
        );
        return result;
    }

    async getAudIcdReportsData(
        clientName: string,
        contractId: string,
        providerSpecialty: string,
        region: string,
        providerState: string,
        year: string,
        providerNpi: string,
        orderBy: string,
        order: string,
        page: number,
        isPCP: string, 
        isSpecialist: string,
        peerName: string): Promise<any> {
        const result = await this.profileRepository.getAudIcdReportsData(
            clientName,
            contractId,
            providerSpecialty,
            region,
            providerState,
            year,
            providerNpi,
            orderBy,
            order,
            page,
            isPCP,
            isSpecialist,
            peerName
        );
        return result;
    }

    async getAllNetworkReportIcds(
        clientName: string,
        contractId: string,
        providerSpecialty: string,
        region: string,
        providerState: string,
        year: string,
        orderBy: string,
        order: string,
        page: number,
        isPCP: string, 
        isSpecialist: string,
        peerName: string
    ): Promise<any> {
        const result = await this.profileRepository.getAllNetworkReportIcds(
            clientName,
            contractId,
            providerSpecialty,
            region,
            providerState,
            year,
            orderBy,
            order,
            page,
            isPCP,
            isSpecialist,
            peerName
        );
        return result;
    }

    async getTopIcdsNotInBottom25(
        clientName: string,
        contractId: string,
        providerSpecialty: string,
        region: string,
        providerState: string,
        year: string,
        page: number,
        order: string,
        orderBy: string,
        isPCP: string, 
        isSpecialist: string,
        peerName: string
        ): Promise<any> {
        const result = await this.profileRepository.getTopIcdsNotInBottom25(
            clientName,
            contractId,
            providerSpecialty,
            region,
            providerState,
            year,
            page,
            order,
            orderBy,
            isPCP,
            isSpecialist,
            peerName
        );
        return result;
    }

    async getHccRepoortData(
        clientName: string,
        contractId: string,
        providerSpecialty: string,
        region: string,
        providerState: string,
        year: string,
        page: number,
        order: string,
        orderBy: string,
        isPCP: string, 
        isSpecialist: string,
        version: string,
        peerName: string): Promise<any> {
        const result = await this.profileRepository.getHccRepoortData(
            clientName,
            contractId,
            providerSpecialty,
            region,
            providerState,
            year,
            page,
            order,
            orderBy,
            isPCP,
            isSpecialist,
            version,
            peerName
        );
        return result;
    }

    async getOneAudIcd(
        clientName: string,
        contractId: string,
        providerSpecialty: string,
        region: string,
        providerState: string,
        year: string,
        icdCode: string,
        page: number,
        isPCP: string, 
        isSpecialist: string): Promise<any> {
        const result = await this.profileRepository.getOneAudIcd(
            clientName,
            contractId,
            providerSpecialty,
            region,
            providerState,
            year,
            icdCode,
            page,
            isPCP,
            isSpecialist
        );
        return result;
    }

    async getOneIcdfromAllNetworks(
        clientName: string,
        contractId: string,
        providerSpecialty: string,
        region: string,
        providerState: string,
        year: string,
        icdCode: string,
        page: number,
        isPCP: string, 
        isSpecialist: string): Promise<any> {
        const result = await this.profileRepository.getOneIcdfromAllNetworks(
            clientName,
            contractId,
            providerSpecialty,
            region,
            providerState,
            year,
            icdCode,
            page,
            isPCP,
            isSpecialist
        );
        return result;
    }

    async getProvOverlap(
        clientName: string,
        contractId: string,
        providerSpecialty: string,
        region: string,
        providerState: string,
        year: string,
        page: number,
        order: string,
        orderBy: string,
        isPCP: string, 
        isSpecialist: string): Promise<any> {
        const result = await this.profileRepository.getProvOverlap(
            clientName,
            contractId,
            providerSpecialty,
            region,
            providerState,
            year,
            page,
            order,
            orderBy,
            isPCP,
            isSpecialist
        );
        return result;
    }

    async getProvOverlapIcds(
        clientName: string,
        contractId: string,
        providerSpecialty: string,
        region: string,
        providerState: string,
        year: string,
        providerNpi: string,
        page: number,
        isPCP: string, 
        isSpecialist: string): Promise<any> {
        const result = await this.profileRepository.getProvOverlapIcds(
            clientName,
            contractId,
            providerSpecialty,
            region,
            providerState,
            year,
            providerNpi,
            page,
            isPCP,
            isSpecialist
        );
        return result;
    }

    async getAudHeatMapData(
        clientName: string,
        contractId: string,
        providerSpecialty: string,
        region: string,
        providerState: string,
        isPCP: string, 
        isSpecialist: string): Promise<any> {
        const result = await this.profileRepository.getAudHeatMapData(
            clientName,
            contractId,
            providerSpecialty,
            region,
            providerState,
            isPCP,
            isSpecialist
        );
        return result;
    }

    async getClientProvHeatMapData(
        clientName: string,
        contractId: string,
        providerSpecialty: string,
        region: string,
        providerState: string): Promise<any> {
        const result = await this.profileRepository.getClientProvHeatMapData(
            clientName,
            contractId,
            providerSpecialty,
            region,
            providerState
        );
        return result;
    }

    async getRevLossHeatMapData(
        clientName: string,
        contractId: string,
        providerSpecialty: string,
        region: string,
        providerState: string,
        isPCP: string, 
        isSpecialist: string): Promise<any> {
        const result = await this.profileRepository.getRevLossHeatMapData(
            clientName,
            contractId,
            providerSpecialty,
            region,
            providerState,
            isPCP,
            isSpecialist
        );
        return result;
    }

    async findAllClients(): Promise<ProfileDTO[]> {
        const resultList = await this.profileRepository.findAllClients();
        return resultList;
    }

    async findByFields(options: FindOneOptions<ProfileDTO>): Promise<ProfileDTO | undefined> {
        const result = await this.profileRepository.findOne(options);
        return ProfileMapper.fromEntityToDTO(result);
    }

    async findAndCount(options: FindManyOptions<ProfileDTO>): Promise<[ProfileDTO[], number]> {
        options.relations = relationshipNames;
        const resultList = await this.profileRepository.findAndCount(options);
        const profileDTO: ProfileDTO[] = [];
        if (resultList && resultList[0]) {
            resultList[0].forEach(profile => profileDTO.push(ProfileMapper.fromEntityToDTO(profile)));
            resultList[0] = profileDTO;
        }
        return resultList;
    }

    async findByContractName(options: FindManyOptions<ProfileDTO>, contractName): Promise<[ProfileDTO[], number]> {
        options.relations = relationshipNames;
        options.where = contractName ? { contract_name: Like(`%${contractName.toUpperCase()}%`) } : {};
        const resultList = await this.profileRepository.findAndCount(options);
        const profileDTO: ProfileDTO[] = [];
        if (resultList && resultList[0]) {
            resultList[0].forEach(profile => profileDTO.push(ProfileMapper.fromEntityToDTO(profile)));
            resultList[0] = profileDTO;
        }
        return resultList;
    }

    async save(profileDTO: ProfileDTO, creator?: string): Promise<ProfileDTO | undefined> {
        const entity = ProfileMapper.fromDTOtoEntity(profileDTO);
        if (creator) {
            if (!entity.createdBy) {
                entity.createdBy = creator;
            }
            entity.lastModifiedBy = creator;
        }
        const result = await this.profileRepository.save(entity);
        return ProfileMapper.fromEntityToDTO(result);
    }

    async update(profileDTO: ProfileDTO, updater?: string): Promise<ProfileDTO | undefined> {
        const entity = ProfileMapper.fromDTOtoEntity(profileDTO);
        if (updater) {
            entity.lastModifiedBy = updater;
        }
        const result = await this.profileRepository.save(entity);
        return ProfileMapper.fromEntityToDTO(result);
    }

    async deleteById(id: number): Promise<void | undefined> {
        await this.profileRepository.delete(id);
        const entityFind = await this.findById(id);
        if (entityFind) {
            throw new HttpException('Error, entity not deleted!', HttpStatus.NOT_FOUND);
        }
        return;
    }

    async getYearOverYearRafScores(contractOrg: string, contractId: string, isPCP: string, isSpecialist: string): Promise<any> {
        const result = await this.profileRepository.getYearOverYearRafScores(contractOrg, contractId, isPCP, isSpecialist);
        return result;
    }
    
}
