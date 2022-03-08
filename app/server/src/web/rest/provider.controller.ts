import { Body, ClassSerializerInterceptor, Controller, Delete, Get, Logger, Param, Post as PostMethod, Put, UseGuards, Req, UseInterceptors } from '@nestjs/common';
import { ApiBearerAuth, ApiUseTags, ApiResponse, ApiOperation } from '@nestjs/swagger';
import { ProviderDTO } from '../../service/dto/provider.dto';
import { ProviderService } from '../../service/provider.service';
import { PageRequest, Page } from '../../domain/base/pagination.entity';
import { AuthGuard,  Roles, RolesGuard, RoleType } from '../../security';
import { HeaderUtil } from '../../client/header-util';
import { Request } from '../../client/request';
import { LoggingInterceptor } from '../../client/interceptors/logging.interceptor';


@Controller('api/providers')
@UseGuards(AuthGuard, RolesGuard)
@UseInterceptors(LoggingInterceptor, ClassSerializerInterceptor)
@ApiBearerAuth()
@ApiUseTags('providers')
export class ProviderController {
  logger = new Logger('ProviderController');

  constructor(private readonly providerService: ProviderService) {}


  @Get('/')
  @Roles(RoleType.USER)
  @ApiResponse({
    status: 200,
    description: 'List all records',
    type: ProviderDTO,
  })
  async getAll(@Req() req: Request): Promise<ProviderDTO []>  {
    const pageRequest: PageRequest = new PageRequest(req.query.page, req.query.size, req.query.sort);
    const [results, count] = await this.providerService.findAndCount({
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
    type: ProviderDTO,
  })
  async getOne(@Param('id') id: number): Promise<ProviderDTO>  {
    return await this.providerService.findById(id);
  }

  @PostMethod('/')
  @Roles(RoleType.ADMIN)
  @ApiOperation({ title: 'Create provider' })
  @ApiResponse({
    status: 201,
    description: 'The record has been successfully created.',
    type: ProviderDTO,
  })
  @ApiResponse({ status: 403, description: 'Forbidden.' })
  async post(@Req() req: Request, @Body() providerDTO: ProviderDTO): Promise<ProviderDTO>  {
    const created = await this.providerService.save(providerDTO, req.user?.login);
    HeaderUtil.addEntityCreatedHeaders(req.res, 'Provider', created.id);
    return created;
  }

  @Put('/')
  @Roles(RoleType.ADMIN)
  @ApiOperation({ title: 'Update provider' })
  @ApiResponse({
    status: 200,
    description: 'The record has been successfully updated.',
    type: ProviderDTO,
  })
  async put(@Req() req: Request, @Body() providerDTO: ProviderDTO): Promise<ProviderDTO>  {
    HeaderUtil.addEntityCreatedHeaders(req.res, 'Provider', providerDTO.id);
    return await this.providerService.update(providerDTO, req.user?.login);
  }

  @Put('/:id')
  @Roles(RoleType.ADMIN)
  @ApiOperation({ title: 'Update provider with id' })
  @ApiResponse({
    status: 200,
    description: 'The record has been successfully updated.',
    type: ProviderDTO,
  })
  async putId(@Req() req: Request, @Body() providerDTO: ProviderDTO): Promise<ProviderDTO>  {
    HeaderUtil.addEntityCreatedHeaders(req.res, 'Provider', providerDTO.id);
    return await this.providerService.update(providerDTO, req.user?.login);
  }

  @Delete('/:id')
  @Roles(RoleType.ADMIN)
  @ApiOperation({ title: 'Delete provider' })
  @ApiResponse({
    status: 204,
    description: 'The record has been successfully deleted.',
  })
  async deleteById(@Req() req: Request, @Param('id') id: number): Promise<void>  {
    HeaderUtil.addEntityDeletedHeaders(req.res, 'Provider', id);
    return await this.providerService.deleteById(id);
  }
}
