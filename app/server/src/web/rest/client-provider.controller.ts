import { Body, ClassSerializerInterceptor, Controller, Delete, Get, Logger, Param, Post as PostMethod, Put, UseGuards, Req, UseInterceptors } from '@nestjs/common';
import { ApiBearerAuth, ApiUseTags, ApiResponse, ApiOperation } from '@nestjs/swagger';
import { ClientProviderDTO } from '../../service/dto/client-provider.dto';
import { ClientProviderService } from '../../service/client-provider.service';
import { PageRequest, Page } from '../../domain/base/pagination.entity';
import { AuthGuard,  Roles, RolesGuard, RoleType } from '../../security';
import { HeaderUtil } from '../../client/header-util';
import { Request } from '../../client/request';
import { LoggingInterceptor } from '../../client/interceptors/logging.interceptor';


@Controller('api/client-providers')
@UseGuards(AuthGuard, RolesGuard)
@UseInterceptors(LoggingInterceptor, ClassSerializerInterceptor)
@ApiBearerAuth()
@ApiUseTags('client-providers')
export class ClientProviderController {
  logger = new Logger('ClientProviderController');

  constructor(private readonly clientProviderService: ClientProviderService) {}


  @Get('/')
  @Roles(RoleType.ADMIN)
  @ApiResponse({
    status: 200,
    description: 'List all records',
    type: ClientProviderDTO,
  })
  async getAll(@Req() req: Request): Promise<ClientProviderDTO []>  {
    const pageRequest: PageRequest = new PageRequest(req.query.page, req.query.size, req.query.sort);
    const [results, count] = await this.clientProviderService.findAndCount({
      skip: +pageRequest.page * pageRequest.size,
      take: +pageRequest.size,
      order: pageRequest.sort.asOrder(),
    });
    HeaderUtil.addPaginationHeaders(req.res, new Page(results, count, pageRequest));
    return results;
  }

  @Get('/count')
  @Roles(RoleType.USER)
  @ApiResponse({
    status: 200,
    description: 'Provider Count',
  })
  async getClientProvidersCount(@Req() req: Request): Promise<any>  {
    return await this.clientProviderService.countClientProviders(req.query.clientName);
  }

  @Get('/:id')
  @Roles(RoleType.ADMIN)
  @ApiResponse({
    status: 200,
    description: 'The found record',
    type: ClientProviderDTO,
  })
  async getOne(@Param('id') id: number): Promise<ClientProviderDTO>  {
    return await this.clientProviderService.findById(id);
  }

  @PostMethod('/')
  @Roles(RoleType.ADMIN)
  @ApiOperation({ title: 'Create clientProvider' })
  @ApiResponse({
    status: 201,
    description: 'The record has been successfully created.',
    type: ClientProviderDTO,
  })
  @ApiResponse({ status: 403, description: 'Forbidden.' })
  async post(@Req() req: Request, @Body() clientProviderDTO: ClientProviderDTO): Promise<ClientProviderDTO>  {
    const created = await this.clientProviderService.save(clientProviderDTO, req.user?.login);
    HeaderUtil.addEntityCreatedHeaders(req.res, 'ClientProvider', created.id);
    return created;
  }

  @Put('/')
  @Roles(RoleType.ADMIN)
  @ApiOperation({ title: 'Update clientProvider' })
  @ApiResponse({
    status: 200,
    description: 'The record has been successfully updated.',
    type: ClientProviderDTO,
  })
  async put(@Req() req: Request, @Body() clientProviderDTO: ClientProviderDTO): Promise<ClientProviderDTO>  {
    HeaderUtil.addEntityCreatedHeaders(req.res, 'ClientProvider', clientProviderDTO.id);
    return await this.clientProviderService.update(clientProviderDTO, req.user?.login);
  }

  @Put('/:id')
  @Roles(RoleType.ADMIN)
  @ApiOperation({ title: 'Update clientProvider with id' })
  @ApiResponse({
    status: 200,
    description: 'The record has been successfully updated.',
    type: ClientProviderDTO,
  })
  async putId(@Req() req: Request, @Body() clientProviderDTO: ClientProviderDTO): Promise<ClientProviderDTO>  {
    HeaderUtil.addEntityCreatedHeaders(req.res, 'ClientProvider', clientProviderDTO.id);
    return await this.clientProviderService.update(clientProviderDTO, req.user?.login);
  }

  @Delete('/:id')
  @Roles(RoleType.ADMIN)
  @ApiOperation({ title: 'Delete clientProvider' })
  @ApiResponse({
    status: 204,
    description: 'The record has been successfully deleted.',
  })
  async deleteById(@Req() req: Request, @Param('id') id: number): Promise<void>  {
    HeaderUtil.addEntityDeletedHeaders(req.res, 'ClientProvider', id);
    return await this.clientProviderService.deleteById(id);
  }
}
