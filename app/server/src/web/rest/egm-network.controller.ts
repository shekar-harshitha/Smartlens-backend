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
import { EgmNpiNetworkDTO } from '../../service/dto/egm-npi-network.dto';
import { EgmNpiNetworkService } from '../../service/egm-npi-network.service';
import { PageRequest, Page } from '../../domain/base/pagination.entity';
import { AuthGuard, Roles, RolesGuard, RoleType } from '../../security';
import { HeaderUtil } from '../../client/header-util';
import { Request } from '../../client/request';
import { LoggingInterceptor } from '../../client/interceptors/logging.interceptor';

@Controller('api/egm-npi-networks')
@UseGuards(AuthGuard, RolesGuard)
@UseInterceptors(LoggingInterceptor, ClassSerializerInterceptor)
@ApiBearerAuth()
@ApiUseTags('egm-npi-networks')
export class EgmNpiNetworkController {
    logger = new Logger('EgmNpiNetworkController');

    constructor(private readonly egmNpiNetworkService: EgmNpiNetworkService) {}

    @Get('/')
    @Roles(RoleType.USER)
    @ApiResponse({
        status: 200,
        description: 'List all records',
        type: EgmNpiNetworkDTO,
    })
    async getAll(@Req() req: Request): Promise<EgmNpiNetworkDTO[]> {
        const pageRequest: PageRequest = new PageRequest(req.query.page, req.query.size, req.query.sort);
        const [results, count] = await this.egmNpiNetworkService.findAndCount({
            skip: +pageRequest.page * pageRequest.size,
            take: +pageRequest.size,
            order: pageRequest.sort.asOrder(),
        });
        HeaderUtil.addPaginationHeaders(req.res, new Page(results, count, pageRequest));
        return results;
    }

    @Get('/:id')
    @Roles(RoleType.USER)
    @ApiResponse({
        status: 200,
        description: 'The found record',
        type: EgmNpiNetworkDTO,
    })
    async getOne(@Param('id') id: number): Promise<EgmNpiNetworkDTO> {
        return await this.egmNpiNetworkService.findById(id);
    }

    @PostMethod('/')
    @Roles(RoleType.ADMIN)
    @ApiOperation({ title: 'Create egmNpiNetwork' })
    @ApiResponse({
        status: 201,
        description: 'The record has been successfully created.',
        type: EgmNpiNetworkDTO,
    })
    @ApiResponse({ status: 403, description: 'Forbidden.' })
    async post(@Req() req: Request, @Body() egmNpiNetworkDTO: EgmNpiNetworkDTO): Promise<EgmNpiNetworkDTO> {
        const created = await this.egmNpiNetworkService.save(egmNpiNetworkDTO, req.user?.login);
        HeaderUtil.addEntityCreatedHeaders(req.res, 'EgmNpiNetwork', created.id);
        return created;
    }

    @Put('/')
    @Roles(RoleType.ADMIN)
    @ApiOperation({ title: 'Update egmNpiNetwork' })
    @ApiResponse({
        status: 200,
        description: 'The record has been successfully updated.',
        type: EgmNpiNetworkDTO,
    })
    async put(@Req() req: Request, @Body() egmNpiNetworkDTO: EgmNpiNetworkDTO): Promise<EgmNpiNetworkDTO> {
        HeaderUtil.addEntityCreatedHeaders(req.res, 'EgmNpiNetwork', egmNpiNetworkDTO.id);
        return await this.egmNpiNetworkService.update(egmNpiNetworkDTO, req.user?.login);
    }

    @Put('/:id')
    @Roles(RoleType.ADMIN)
    @ApiOperation({ title: 'Update egmNpiNetwork with id' })
    @ApiResponse({
        status: 200,
        description: 'The record has been successfully updated.',
        type: EgmNpiNetworkDTO,
    })
    async putId(@Req() req: Request, @Body() egmNpiNetworkDTO: EgmNpiNetworkDTO): Promise<EgmNpiNetworkDTO> {
        HeaderUtil.addEntityCreatedHeaders(req.res, 'EgmNpiNetwork', egmNpiNetworkDTO.id);
        return await this.egmNpiNetworkService.update(egmNpiNetworkDTO, req.user?.login);
    }

    @Delete('/:id')
    @Roles(RoleType.ADMIN)
    @ApiOperation({ title: 'Delete egmNpiNetwork' })
    @ApiResponse({
        status: 204,
        description: 'The record has been successfully deleted.',
    })
    async deleteById(@Req() req: Request, @Param('id') id: number): Promise<void> {
        HeaderUtil.addEntityDeletedHeaders(req.res, 'EgmNpiNetwork', id);
        return await this.egmNpiNetworkService.deleteById(id);
    }
}
