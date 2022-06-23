import {
    Body,
    ClassSerializerInterceptor,
    Controller,
    Delete,
    Get,
    Logger,
    Param,
    Post as PostMethod,
    Put,
    UseGuards,
    Req,
    UseInterceptors,
} from '@nestjs/common';
import { ApiBearerAuth, ApiUseTags, ApiResponse, ApiOperation } from '@nestjs/swagger';
import { ProfileDTO } from '../../service/dto/profile.dto';
import { ProfileService } from '../../service/profile.service';
import { PageRequest, Page } from '../../domain/base/pagination.entity';
import { AuthGuard, Roles, RolesGuard, RoleType } from '../../security';
import { HeaderUtil } from '../../client/header-util';
import { Request } from '../../client/request';
import { LoggingInterceptor } from '../../client/interceptors/logging.interceptor';

@Controller('api/profiles')
@UseGuards(AuthGuard, RolesGuard)
@UseInterceptors(LoggingInterceptor, ClassSerializerInterceptor)
@ApiBearerAuth()
@ApiUseTags('profiles')
export class ProfileController {
    logger = new Logger('ProfileController');

    constructor(private readonly profileService: ProfileService) {}

    @Get('/')
    @Roles(RoleType.USER)
    @ApiResponse({
        status: 200,
        description: 'List all records',
        type: ProfileDTO,
    })
    async getAll(@Req() req: Request): Promise<ProfileDTO[]> {
        const pageRequest: PageRequest = new PageRequest(req.query.page, req.query.size, req.query.sort);
        const [results, count] = await this.profileService.findAndCount({
            skip: +pageRequest.page * pageRequest.size,
            take: +pageRequest.size,
            order: pageRequest.sort.asOrder(),
        });
        HeaderUtil.addPaginationHeaders(req.res, new Page(results, count, pageRequest));
        return results;
    }

    @Get('/contracts')
    @Roles(RoleType.USER)
    @ApiResponse({
        status: 200,
        description: 'List all records',
    })
    async getDistinctContracts(@Req() req: Request): Promise<any[]> {
      return await this.profileService.getDistinctContracts();
    }
    
    @Get('/contracts/client')
    @Roles(RoleType.USER)
    @ApiResponse({
        status: 200,
        description: 'The Contract IDs and Names'
    })
    async findDistinctContractsByClient(@Req() req: Request): Promise<any[]> {
        return await this.profileService.findDistinctContractsByClient(req.query.contractName);
    }

    @Get('/scores/contracts')
    @Roles(RoleType.USER)
    @ApiResponse({
      status: 200,
      description: 'Current & Suspect Contracts RAFs',
    })
    async findContractRaf(@Req() req: Request): Promise<any> {
      return await this.profileService.findContractRaf(
          req.query.contractName, 
          req.query.contractId,
          req.query.isPCP,
          req.query.isSpecialist
        )
    }

    @Get('/avghcc')
    @Roles(RoleType.USER)
    @ApiResponse({
        status: 200,
        description: 'The found records',
    })
    async findAvgHccScores(@Req() req: Request): Promise<any[]>{
      return await this.profileService.findAvgHccScores(
          req.query.contractName,
          req.query.isPCP,
          req.query.isSpecialist
        )
    }

    @Get('/client/riskofaudit')
    @Roles(RoleType.USER)
    @ApiResponse({
        status: 200,
        description: 'risk of audit Z-score data',
    })
    async getClientRiskOfAuditTableData(@Req() req: Request): Promise<any[]>{
      return await this.profileService.getClientRiskOfAuditTableData(
          req.query.clientName,
          req.query.contractId,
          req.query.specialty,
          req.query.region,
          req.query.state,
          req.query.isPCP,
          req.query.isSpecialist
        )
    }

    @Get('/client/potentialrevenue')
    @Roles(RoleType.USER)
    @ApiResponse({
        status: 200,
        description: 'Potential Revenue Loss Z Scores',
    })
    async getClientPotentialRevenueTableData(@Req() req: Request): Promise<any[]>{
      return await this.profileService.getClientPotentialRevenueTableData(
          req.query.clientName,
          req.query.contractId,
          req.query.specialty,
          req.query.region,
          req.query.state,
          req.query.isPCP,
          req.query.isSpecialist
        )
    }

    @Get('/reports/icd/auditrisk')
    @Roles(RoleType.USER)
    @ApiResponse({
        status: 200,
        description: 'ICD Reports Data for top 25%',
    })
    async getAudIcdReportsData(@Req() req: Request): Promise<any[]>{
      return await this.profileService.getAudIcdReportsData(req.query.clientName
        , req.query.contractId
        , req.query.specialty
        , req.query.region
        , req.query.state
        , req.query.year
        , req.query.providerNpi
        , req.query.orderBy
        , req.query.order
        , req.query.page
        , req.query.isPCP
        , req.query.isSpecialist
        , req.query.peerName)
    }

    @Get('/reports/icd/client/all')
    @Roles(RoleType.USER)
    @ApiResponse({
        status: 200,
        description: 'ICD Reports Data for all in network providers',
    })
    async getAllNetworkReportIcds(@Req() req: Request): Promise<any[]>{
      return await this.profileService.getAllNetworkReportIcds(req.query.clientName
        , req.query.contractId
        , req.query.specialty
        , req.query.region
        , req.query.state
        , req.query.year
        , req.query.orderBy
        , req.query.order
        , req.query.page
        , req.query.isPCP
        , req.query.isSpecialist
        , req.query.peerName )
    }

    @Get('/reports/icd/bottom')
    @Roles(RoleType.USER)
    @ApiResponse({
        status: 200,
        description: 'Top ICDs not submitted in bottom 25%',
    })
    async getTopIcdsNotInBottom25(@Req() req: Request): Promise<any[]>{
      return await this.profileService.getTopIcdsNotInBottom25(req.query.clientName
        , req.query.contractId
        , req.query.specialty
        , req.query.region
        , req.query.state
        , req.query.year
        , req.query.page
        , req.query.order
        , req.query.orderBy
        , req.query.isPCP
        , req.query.isSpecialist
        , req.query.peerName)
    }

    @Get('/reports/hcc/report')
    @Roles(RoleType.USER)
    @ApiResponse({
        status: 200,
        description: 'Top HCCs submitted by version',
    })
    async getHccRepoortData(@Req() req: Request): Promise<any[]>{
        return await this.profileService.getHccRepoortData(req.query.clientName
          , req.query.contractId
          , req.query.specialty
          , req.query.region
          , req.query.state
          , req.query.year
          , req.query.page
          , req.query.order
          , req.query.orderBy
          , req.query.isPCP
          , req.query.isSpecialist
          , req.query.version
          , req.query.peerName  )
      }
    
      @Get('/reports/icd/auditrisk/findOne')
      @Roles(RoleType.USER)
      @ApiResponse({
          status: 200,
          description: 'ICD Reports Data for top 25%',
      })
      async getOneAudIcd(@Req() req: Request): Promise<any[]>{
        return await this.profileService.getOneAudIcd(req.query.clientName
          , req.query.contractId
          , req.query.specialty
          , req.query.region
          , req.query.state
          , req.query.year
          , req.query.icdCode
          , req.query.page
          , req.query.isPCP
          , req.query.isSpecialist )
      }

      @Get('/reports/icd/client/findOne')
      @Roles(RoleType.USER)
      @ApiResponse({
          status: 200,
          description: 'ICD Reports Data for top 25%',
      })
      async getOneIcdfromAllNetworks(@Req() req: Request): Promise<any[]>{
        return await this.profileService.getOneIcdfromAllNetworks(req.query.clientName
          , req.query.contractId
          , req.query.specialty
          , req.query.region
          , req.query.state
          , req.query.year
          , req.query.icdCode
          , req.query.page
          , req.query.isPCP
          , req.query.isSpecialist)
      }

    @Get('/reports/overlap/provider')
    @Roles(RoleType.USER)
    @ApiResponse({
        status: 200,
        description: 'Get Unique Providers in Top 25%',
    })
    async getProvOverlap(@Req() req: Request): Promise<any[]>{
        return await this.profileService.getProvOverlap(req.query.clientName
        , req.query.contractId
        , req.query.specialty
        , req.query.region
        , req.query.state
        , req.query.year
        , req.query.page
        , req.query.order
        , req.query.orderBy
        , req.query.isPCP
        , req.query.isSpecialist   )
    }

    @Get('/reports/overlap/provider/icds')
    @Roles(RoleType.USER)
    @ApiResponse({
        status: 200,
        description: `Get Overlapping ICDs for Provider in
        other healthplans`,
    })
    async getProvOverlapIcds(@Req() req: Request): Promise<any[]>{
        return await this.profileService.getProvOverlapIcds(req.query.clientName
        , req.query.contractId
        , req.query.specialty
        , req.query.region
        , req.query.state
        , req.query.year
        , req.query.providerNpi
        , req.query.page
        , req.query.isPCP
        , req.query.isSpecialist )
    }

    @Get('/reports/heatmap/auditRisk')
    @Roles(RoleType.USER)
    @ApiResponse({
        status: 200,
        description: `Get FIPs Codes and Provider count for top 25% ssz`,
    })
    async getAudHeatMapData(@Req() req: Request): Promise<any[]>{
        return await this.profileService.getAudHeatMapData(req.query.clientName
        , req.query.contractId
        , req.query.specialty
        , req.query.region
        , req.query.state
        , req.query.isPCP
        , req.query.isSpecialist)
    }

    @Get('/reports/heatmap/client/all')
    @Roles(RoleType.USER)
    @ApiResponse({
        status: 200,
        description: `Get FIPs Codes and Provider count`,
    })
    async getClientProvHeatMapData(@Req() req: Request): Promise<any[]>{
        return await this.profileService.getClientProvHeatMapData(req.query.clientName
        , req.query.contractId
        , req.query.specialty
        , req.query.region
        , req.query.state)
    }

    @Get('/reports/heatmap/potentialrevenue')
    @Roles(RoleType.USER)
    @ApiResponse({
        status: 200,
        description: `Get FIPs Codes and Provider count for bottom 25% ssz`,
    })
    async getRevLossHeatMapData(@Req() req: Request): Promise<any[]>{
        return await this.profileService.getRevLossHeatMapData(req.query.clientName
        , req.query.contractId
        , req.query.specialty
        , req.query.region
        , req.query.state
        , req.query.isPCP
        , req.query.isSpecialist)
    }

    @Get('/client/all')
    @Roles(RoleType.ADMIN)
    @ApiResponse({
        status: 200,
        description: 'All Contract Orgs',
        type: ProfileDTO,
    })
    async findAllClients(): Promise<ProfileDTO[]> {
        return await this.profileService.findAllClients();
    }
    
    @Get('/:id')
    @Roles(RoleType.USER)
    @ApiResponse({
        status: 200,
        description: 'The found record',
        type: ProfileDTO,
    })
    async getOne(@Param('id') id: number): Promise<ProfileDTO> {
        return await this.profileService.findById(id);
    }

    @Get('/contract/name')
    @Roles(RoleType.USER)
    @ApiResponse({
        status: 200,
        description: 'The found records',
        type: ProfileDTO,
    })
    async searchProfilesByName(@Req() req: Request): Promise<ProfileDTO[]> {
        const pageRequest: PageRequest = new PageRequest(req.query.page, req.query.size, req.query.sort);
        const [results, count] = await this.profileService.findByContractName(
            {
                skip: +pageRequest.page * pageRequest.size,
                take: +pageRequest.size,
                order: pageRequest.sort.asOrder(),
            },
            req.query.contractName,
        );

        HeaderUtil.addPaginationHeaders(req.res, new Page(results, count, pageRequest));
        return results;
    }

    @PostMethod('/')
    @Roles(RoleType.ADMIN)
    @ApiOperation({ title: 'Create profile' })
    @ApiResponse({
        status: 201,
        description: 'The record has been successfully created.',
        type: ProfileDTO,
    })
    @ApiResponse({ status: 403, description: 'Forbidden.' })
    async post(@Req() req: Request, @Body() profileDTO: ProfileDTO): Promise<ProfileDTO> {
        const created = await this.profileService.save(profileDTO, req.user?.login);
        HeaderUtil.addEntityCreatedHeaders(req.res, 'Profile', created.id);
        return created;
    }

    @Put('/')
    @Roles(RoleType.ADMIN)
    @ApiOperation({ title: 'Update profile' })
    @ApiResponse({
        status: 200,
        description: 'The record has been successfully updated.',
        type: ProfileDTO,
    })
    async put(@Req() req: Request, @Body() profileDTO: ProfileDTO): Promise<ProfileDTO> {
        HeaderUtil.addEntityCreatedHeaders(req.res, 'Profile', profileDTO.id);
        return await this.profileService.update(profileDTO, req.user?.login);
    }

    @Put('/:id')
    @Roles(RoleType.ADMIN)
    @ApiOperation({ title: 'Update profile with id' })
    @ApiResponse({
        status: 200,
        description: 'The record has been successfully updated.',
        type: ProfileDTO,
    })
    async putId(@Req() req: Request, @Body() profileDTO: ProfileDTO): Promise<ProfileDTO> {
        HeaderUtil.addEntityCreatedHeaders(req.res, 'Profile', profileDTO.id);
        return await this.profileService.update(profileDTO, req.user?.login);
    }

    @Delete('/:id')
    @Roles(RoleType.ADMIN)
    @ApiOperation({ title: 'Delete profile' })
    @ApiResponse({
        status: 204,
        description: 'The record has been successfully deleted.',
    })
    async deleteById(@Req() req: Request, @Param('id') id: number): Promise<void> {
        HeaderUtil.addEntityDeletedHeaders(req.res, 'Profile', id);
        return await this.profileService.deleteById(id);
    }

    @Get('/yearoveryear/scores')
    @Roles(RoleType.USER)
    @ApiResponse({
      status: 200,
      description: 'Year over Year Current & Suspect RAFs',
    })
    async getYearOverYearRafScores(@Req() req: Request): Promise<any> {
        this.logger.log('This is the Client', JSON.stringify(req.query.contractOrg));
      return await this.profileService.getYearOverYearRafScores(
          req.query.contractOrg,
          req.query.contractId,
          req.query.isPCP,
          req.query.isSpecialist
        )
    }
}
