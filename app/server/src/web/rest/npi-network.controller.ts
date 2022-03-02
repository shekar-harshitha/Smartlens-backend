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
import { NpiNetworkDTO } from '../../service/dto/npi-network.dto';
import { NpiNetworkService } from '../../service/npi-network.service';
import { PageRequest, Page } from '../../domain/base/pagination.entity';
import { AuthGuard, Roles, RolesGuard, RoleType } from '../../security';
import { HeaderUtil } from '../../client/header-util';
import { Request } from '../../client/request';
import { LoggingInterceptor } from '../../client/interceptors/logging.interceptor';

@Controller('api/npi-networks')
@UseGuards(AuthGuard, RolesGuard)
@UseInterceptors(LoggingInterceptor, ClassSerializerInterceptor)
@ApiBearerAuth()
@ApiUseTags('npi-networks')
export class NpiNetworkController {
    logger = new Logger('NpiNetworkController');

    constructor(private readonly npiNetworkService: NpiNetworkService) {}

    @Get('/')
    @Roles(RoleType.USER)
    @ApiResponse({
        status: 200,
        description: 'List all records',
        type: NpiNetworkDTO,
    })
    async getAll(@Req() req: Request): Promise<NpiNetworkDTO[]> {
        const pageRequest: PageRequest = new PageRequest(req.query.page, req.query.size, req.query.sort);
        const [results, count] = await this.npiNetworkService.findAndCount({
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
        type: NpiNetworkDTO,
    })
    async getOne(@Param('id') id: number): Promise<NpiNetworkDTO> {
        return await this.npiNetworkService.findById(id);
    }

    @PostMethod('/')
    @Roles(RoleType.ADMIN)
    @ApiOperation({ title: 'Create npiNetwork' })
    @ApiResponse({
        status: 201,
        description: 'The record has been successfully created.',
        type: NpiNetworkDTO,
    })
    @ApiResponse({ status: 403, description: 'Forbidden.' })
    async post(@Req() req: Request, @Body() npiNetworkDTO: NpiNetworkDTO): Promise<NpiNetworkDTO> {
        const created = await this.npiNetworkService.save(npiNetworkDTO, req.user?.login);
        HeaderUtil.addEntityCreatedHeaders(req.res, 'NpiNetwork', created.id);
        return created;
    }

    @Put('/')
    @Roles(RoleType.ADMIN)
    @ApiOperation({ title: 'Update npiNetwork' })
    @ApiResponse({
        status: 200,
        description: 'The record has been successfully updated.',
        type: NpiNetworkDTO,
    })
    async put(@Req() req: Request, @Body() npiNetworkDTO: NpiNetworkDTO): Promise<NpiNetworkDTO> {
        HeaderUtil.addEntityCreatedHeaders(req.res, 'NpiNetwork', npiNetworkDTO.id);
        return await this.npiNetworkService.update(npiNetworkDTO, req.user?.login);
    }

    @Put('/:id')
    @Roles(RoleType.ADMIN)
    @ApiOperation({ title: 'Update npiNetwork with id' })
    @ApiResponse({
        status: 200,
        description: 'The record has been successfully updated.',
        type: NpiNetworkDTO,
    })
    async putId(@Req() req: Request, @Body() npiNetworkDTO: NpiNetworkDTO): Promise<NpiNetworkDTO> {
        HeaderUtil.addEntityCreatedHeaders(req.res, 'NpiNetwork', npiNetworkDTO.id);
        return await this.npiNetworkService.update(npiNetworkDTO, req.user?.login);
    }

    @Delete('/:id')
    @Roles(RoleType.ADMIN)
    @ApiOperation({ title: 'Delete npiNetwork' })
    @ApiResponse({
        status: 204,
        description: 'The record has been successfully deleted.',
    })
    async deleteById(@Req() req: Request, @Param('id') id: number): Promise<void> {
        HeaderUtil.addEntityDeletedHeaders(req.res, 'NpiNetwork', id);
        return await this.npiNetworkService.deleteById(id);
    }
}
