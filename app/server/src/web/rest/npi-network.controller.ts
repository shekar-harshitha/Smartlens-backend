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
import { IcdNpiNetworkDTO } from '../../service/dto/icd-npi-network.dto';
import { IcdNpiNetworkService } from '../../service/icd-npi-network.service';
import { PageRequest, Page } from '../../domain/base/pagination.entity';
import { AuthGuard, Roles, RolesGuard, RoleType } from '../../security';
import { HeaderUtil } from '../../client/header-util';
import { Request } from '../../client/request';
import { LoggingInterceptor } from '../../client/interceptors/logging.interceptor';

@Controller('api/icd-npi-networks')
@UseGuards(AuthGuard, RolesGuard)
@UseInterceptors(LoggingInterceptor, ClassSerializerInterceptor)
@ApiBearerAuth()
@ApiUseTags('icd-npi-networks')
export class IcdNpiNetworkController {
    logger = new Logger('IcdNpiNetworkController');

    constructor(private readonly icdNpiNetworkService: IcdNpiNetworkService) {}

    @Get('/')
    @Roles(RoleType.USER)
    @ApiResponse({
        status: 200,
        description: 'List all records',
        type: IcdNpiNetworkDTO,
    })
    async getAll(@Req() req: Request): Promise<IcdNpiNetworkDTO[]> {
        const pageRequest: PageRequest = new PageRequest(req.query.page, req.query.size, req.query.sort);
        const [results, count] = await this.icdNpiNetworkService.findAndCount({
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
        type: IcdNpiNetworkDTO,
    })
    async getOne(@Param('id') id: number): Promise<IcdNpiNetworkDTO> {
        return await this.icdNpiNetworkService.findById(id);
    }

    @PostMethod('/')
    @Roles(RoleType.ADMIN)
    @ApiOperation({ title: 'Create icdNpiNetwork' })
    @ApiResponse({
        status: 201,
        description: 'The record has been successfully created.',
        type: IcdNpiNetworkDTO,
    })
    @ApiResponse({ status: 403, description: 'Forbidden.' })
    async post(@Req() req: Request, @Body() icdNpiNetworkDTO: IcdNpiNetworkDTO): Promise<IcdNpiNetworkDTO> {
        const created = await this.icdNpiNetworkService.save(icdNpiNetworkDTO, req.user?.login);
        HeaderUtil.addEntityCreatedHeaders(req.res, 'IcdNpiNetwork', created.id);
        return created;
    }

    @Put('/')
    @Roles(RoleType.ADMIN)
    @ApiOperation({ title: 'Update icdNpiNetwork' })
    @ApiResponse({
        status: 200,
        description: 'The record has been successfully updated.',
        type: IcdNpiNetworkDTO,
    })
    async put(@Req() req: Request, @Body() icdNpiNetworkDTO: IcdNpiNetworkDTO): Promise<IcdNpiNetworkDTO> {
        HeaderUtil.addEntityCreatedHeaders(req.res, 'IcdNpiNetwork', icdNpiNetworkDTO.id);
        return await this.icdNpiNetworkService.update(icdNpiNetworkDTO, req.user?.login);
    }

    @Put('/:id')
    @Roles(RoleType.ADMIN)
    @ApiOperation({ title: 'Update icdNpiNetwork with id' })
    @ApiResponse({
        status: 200,
        description: 'The record has been successfully updated.',
        type: IcdNpiNetworkDTO,
    })
    async putId(@Req() req: Request, @Body() icdNpiNetworkDTO: IcdNpiNetworkDTO): Promise<IcdNpiNetworkDTO> {
        HeaderUtil.addEntityCreatedHeaders(req.res, 'IcdNpiNetwork', icdNpiNetworkDTO.id);
        return await this.icdNpiNetworkService.update(icdNpiNetworkDTO, req.user?.login);
    }

    @Delete('/:id')
    @Roles(RoleType.ADMIN)
    @ApiOperation({ title: 'Delete icdNpiNetwork' })
    @ApiResponse({
        status: 204,
        description: 'The record has been successfully deleted.',
    })
    async deleteById(@Req() req: Request, @Param('id') id: number): Promise<void> {
        HeaderUtil.addEntityDeletedHeaders(req.res, 'IcdNpiNetwork', id);
        return await this.icdNpiNetworkService.deleteById(id);
    }
}
