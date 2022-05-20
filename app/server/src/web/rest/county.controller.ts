import { Body, ClassSerializerInterceptor, Controller, Delete, Get, Logger, Param, Post as PostMethod, Put, UseGuards, Req, UseInterceptors } from '@nestjs/common';
import { ApiBearerAuth, ApiUseTags, ApiResponse, ApiOperation } from '@nestjs/swagger';
import { CountyDTO } from '../../service/dto/county.dto';
import { CountyService } from '../../service/county.service';
import { PageRequest, Page } from '../../domain/base/pagination.entity';
import { AuthGuard,  Roles, RolesGuard, RoleType } from '../../security';
import { HeaderUtil } from '../../client/header-util';
import { Request } from '../../client/request';
import { LoggingInterceptor } from '../../client/interceptors/logging.interceptor';


@Controller('api/counties')
@UseGuards(AuthGuard, RolesGuard)
@UseInterceptors(LoggingInterceptor, ClassSerializerInterceptor)
@ApiBearerAuth()
@ApiUseTags('counties')
export class CountyController {
  logger = new Logger('CountyController');

  constructor(private readonly countyService: CountyService) {}


  @Get('/')
  @Roles(RoleType.USER)
  @ApiResponse({
    status: 200,
    description: 'List all records',
    type: CountyDTO,
  })
  async getAll(@Req() req: Request): Promise<CountyDTO []>  {
    const pageRequest: PageRequest = new PageRequest(req.query.page, req.query.size, req.query.sort);
    const [results, count] = await this.countyService.findAndCount({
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
    type: CountyDTO,
  })
  async getOne(@Param('id') id: number): Promise<CountyDTO>  {
    return await this.countyService.findById(id);
  }

  @PostMethod('/')
  @Roles(RoleType.ADMIN)
  @ApiOperation({ title: 'Create county' })
  @ApiResponse({
    status: 201,
    description: 'The record has been successfully created.',
    type: CountyDTO,
  })
  @ApiResponse({ status: 403, description: 'Forbidden.' })
  async post(@Req() req: Request, @Body() countyDTO: CountyDTO): Promise<CountyDTO>  {
    const created = await this.countyService.save(countyDTO, req.user?.login);
    HeaderUtil.addEntityCreatedHeaders(req.res, 'County', created.id);
    return created;
  }

  @Put('/')
  @Roles(RoleType.ADMIN)
  @ApiOperation({ title: 'Update county' })
  @ApiResponse({
    status: 200,
    description: 'The record has been successfully updated.',
    type: CountyDTO,
  })
  async put(@Req() req: Request, @Body() countyDTO: CountyDTO): Promise<CountyDTO>  {
    HeaderUtil.addEntityCreatedHeaders(req.res, 'County', countyDTO.id);
    return await this.countyService.update(countyDTO, req.user?.login);
  }

  @Put('/:id')
  @Roles(RoleType.ADMIN)
  @ApiOperation({ title: 'Update county with id' })
  @ApiResponse({
    status: 200,
    description: 'The record has been successfully updated.',
    type: CountyDTO,
  })
  async putId(@Req() req: Request, @Body() countyDTO: CountyDTO): Promise<CountyDTO>  {
    HeaderUtil.addEntityCreatedHeaders(req.res, 'County', countyDTO.id);
    return await this.countyService.update(countyDTO, req.user?.login);
  }

  @Delete('/:id')
  @Roles(RoleType.ADMIN)
  @ApiOperation({ title: 'Delete county' })
  @ApiResponse({
    status: 204,
    description: 'The record has been successfully deleted.',
  })
  async deleteById(@Req() req: Request, @Param('id') id: number): Promise<void>  {
    HeaderUtil.addEntityDeletedHeaders(req.res, 'County', id);
    return await this.countyService.deleteById(id);
  }
}
