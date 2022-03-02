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
import { ClientDTO } from '../../service/dto/client.dto';
import { ClientService } from '../../service/client.service';
import { PageRequest, Page } from '../../domain/base/pagination.entity';
import { AuthGuard, Roles, RolesGuard, RoleType } from '../../security';
import { HeaderUtil } from '../../client/header-util';
import { Request } from '../../client/request';
import { LoggingInterceptor } from '../../client/interceptors/logging.interceptor';

@Controller('api/clients')
@UseGuards(AuthGuard, RolesGuard)
@UseInterceptors(LoggingInterceptor, ClassSerializerInterceptor)
@ApiBearerAuth()
@ApiUseTags('clients')
export class ClientController {
    logger = new Logger('ClientController');

    constructor(private readonly clientService: ClientService) {}

    @Get('/')
    @Roles(RoleType.ADMIN)
    @ApiResponse({
        status: 200,
        description: 'List all records',
        type: ClientDTO,
    })
    async getAll(@Req() req: Request): Promise<ClientDTO[]> {
        const pageRequest: PageRequest = new PageRequest(req.query.page, req.query.size, req.query.sort);
        const [results, count] = await this.clientService.findAndCount({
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
        type: ClientDTO,
    })
    async getOne(@Param('id') id: number): Promise<ClientDTO> {
        return await this.clientService.findById(id);
    }

    @PostMethod('/')
    @Roles(RoleType.ADMIN)
    @ApiOperation({ title: 'Create client' })
    @ApiResponse({
        status: 201,
        description: 'The record has been successfully created.',
        type: ClientDTO,
    })
    @ApiResponse({ status: 403, description: 'Forbidden.' })
    async post(@Req() req: Request, @Body() clientDTO: ClientDTO): Promise<ClientDTO> {
        const created = await this.clientService.save(clientDTO, req.user?.login);
        HeaderUtil.addEntityCreatedHeaders(req.res, 'Client', created.id);
        return created;
    }

    @Put('/')
    @Roles(RoleType.ADMIN)
    @ApiOperation({ title: 'Update client' })
    @ApiResponse({
        status: 200,
        description: 'The record has been successfully updated.',
        type: ClientDTO,
    })
    async put(@Req() req: Request, @Body() clientDTO: ClientDTO): Promise<ClientDTO> {
        HeaderUtil.addEntityCreatedHeaders(req.res, 'Client', clientDTO.id);
        return await this.clientService.update(clientDTO, req.user?.login);
    }

    @Put('/:id')
    @Roles(RoleType.ADMIN)
    @ApiOperation({ title: 'Update client with id' })
    @ApiResponse({
        status: 200,
        description: 'The record has been successfully updated.',
        type: ClientDTO,
    })
    async putId(@Req() req: Request, @Body() clientDTO: ClientDTO): Promise<ClientDTO> {
        HeaderUtil.addEntityCreatedHeaders(req.res, 'Client', clientDTO.id);
        return await this.clientService.update(clientDTO, req.user?.login);
    }

    @Delete('/:id')
    @Roles(RoleType.ADMIN)
    @ApiOperation({ title: 'Delete client' })
    @ApiResponse({
        status: 204,
        description: 'The record has been successfully deleted.',
    })
    async deleteById(@Req() req: Request, @Param('id') id: number): Promise<void> {
        HeaderUtil.addEntityDeletedHeaders(req.res, 'Client', id);
        return await this.clientService.deleteById(id);
    }
}
