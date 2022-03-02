import { Body, ClassSerializerInterceptor, Controller, Delete, Get, Logger, Param, Post as PostMethod, Put, UseGuards, Req, UseInterceptors } from '@nestjs/common';
import { ApiBearerAuth, ApiUseTags, ApiResponse, ApiOperation } from '@nestjs/swagger';
import { EnrollmentDTO } from '../../service/dto/enrollment.dto';
import { EnrollmentService } from '../../service/enrollment.service';
import { PageRequest, Page } from '../../domain/base/pagination.entity';
import { AuthGuard,  Roles, RolesGuard, RoleType } from '../../security';
import { HeaderUtil } from '../../client/header-util';
import { Request } from '../../client/request';
import { LoggingInterceptor } from '../../client/interceptors/logging.interceptor';


@Controller('api/enrollments')
@UseGuards(AuthGuard, RolesGuard)
@UseInterceptors(LoggingInterceptor, ClassSerializerInterceptor)
@ApiBearerAuth()
@ApiUseTags('enrollments')
export class EnrollmentController {
  logger = new Logger('EnrollmentController');

  constructor(private readonly enrollmentService: EnrollmentService) {}


  @Get('/')
  @Roles(RoleType.USER)
  @ApiResponse({
    status: 200,
    description: 'List all records',
    type: EnrollmentDTO,
  })
  async getAll(@Req() req: Request): Promise<EnrollmentDTO []>  {
    const pageRequest: PageRequest = new PageRequest(req.query.page, req.query.size, req.query.sort);
    const [results, count] = await this.enrollmentService.findAndCount({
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
    type: EnrollmentDTO,
  })
  async getOne(@Param('id') id: number): Promise<EnrollmentDTO>  {
    return await this.enrollmentService.findById(id);
  }

  @PostMethod('/')
  @Roles(RoleType.ADMIN)
  @ApiOperation({ title: 'Create enrollment' })
  @ApiResponse({
    status: 201,
    description: 'The record has been successfully created.',
    type: EnrollmentDTO,
  })
  @ApiResponse({ status: 403, description: 'Forbidden.' })
  async post(@Req() req: Request, @Body() enrollmentDTO: EnrollmentDTO): Promise<EnrollmentDTO>  {
    const created = await this.enrollmentService.save(enrollmentDTO, req.user?.login);
    HeaderUtil.addEntityCreatedHeaders(req.res, 'Enrollment', created.id);
    return created;
  }

  @Put('/')
  @Roles(RoleType.ADMIN)
  @ApiOperation({ title: 'Update enrollment' })
  @ApiResponse({
    status: 200,
    description: 'The record has been successfully updated.',
    type: EnrollmentDTO,
  })
  async put(@Req() req: Request, @Body() enrollmentDTO: EnrollmentDTO): Promise<EnrollmentDTO>  {
    HeaderUtil.addEntityCreatedHeaders(req.res, 'Enrollment', enrollmentDTO.id);
    return await this.enrollmentService.update(enrollmentDTO, req.user?.login);
  }

  @Put('/:id')
  @Roles(RoleType.ADMIN)
  @ApiOperation({ title: 'Update enrollment with id' })
  @ApiResponse({
    status: 200,
    description: 'The record has been successfully updated.',
    type: EnrollmentDTO,
  })
  async putId(@Req() req: Request, @Body() enrollmentDTO: EnrollmentDTO): Promise<EnrollmentDTO>  {
    HeaderUtil.addEntityCreatedHeaders(req.res, 'Enrollment', enrollmentDTO.id);
    return await this.enrollmentService.update(enrollmentDTO, req.user?.login);
  }

  @Delete('/:id')
  @Roles(RoleType.ADMIN)
  @ApiOperation({ title: 'Delete enrollment' })
  @ApiResponse({
    status: 204,
    description: 'The record has been successfully deleted.',
  })
  async deleteById(@Req() req: Request, @Param('id') id: number): Promise<void>  {
    HeaderUtil.addEntityDeletedHeaders(req.res, 'Enrollment', id);
    return await this.enrollmentService.deleteById(id);
  }
}
