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
import { SpecialtyDTO } from '../../service/dto/specialty.dto';
import { SpecialtyService } from '../../service/specialty.service';
import { PageRequest, Page } from '../../domain/base/pagination.entity';
import { AuthGuard, Roles, RolesGuard, RoleType } from '../../security';
import { HeaderUtil } from '../../client/header-util';
import { Request } from '../../client/request';
import { LoggingInterceptor } from '../../client/interceptors/logging.interceptor';

@Controller('api/specialties')
@UseGuards(AuthGuard, RolesGuard)
@UseInterceptors(LoggingInterceptor, ClassSerializerInterceptor)
@ApiBearerAuth()
@ApiUseTags('specialties')
export class SpecialtyController {
    logger = new Logger('SpecialtyController');

    constructor(private readonly specialtyService: SpecialtyService) {}

    @Get('/')
    @Roles(RoleType.USER)
    @ApiResponse({
        status: 200,
        description: 'List all records',
        type: SpecialtyDTO,
    })
    async getAll(@Req() req: Request): Promise<SpecialtyDTO[]> {
        const pageRequest: PageRequest = new PageRequest(req.query.page, req.query.size, req.query.sort);
        const [results, count] = await this.specialtyService.findAndCount({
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
        type: SpecialtyDTO,
    })
    async getOne(@Param('id') id: number): Promise<SpecialtyDTO> {
        return await this.specialtyService.findById(id);
    }

    @PostMethod('/')
    @Roles(RoleType.ADMIN)
    @ApiOperation({ title: 'Create specialty' })
    @ApiResponse({
        status: 201,
        description: 'The record has been successfully created.',
        type: SpecialtyDTO,
    })
    @ApiResponse({ status: 403, description: 'Forbidden.' })
    async post(@Req() req: Request, @Body() specialtyDTO: SpecialtyDTO): Promise<SpecialtyDTO> {
        const created = await this.specialtyService.save(specialtyDTO, req.user?.login);
        HeaderUtil.addEntityCreatedHeaders(req.res, 'Specialty', created.id);
        return created;
    }

    @Put('/')
    @Roles(RoleType.ADMIN)
    @ApiOperation({ title: 'Update specialty' })
    @ApiResponse({
        status: 200,
        description: 'The record has been successfully updated.',
        type: SpecialtyDTO,
    })
    async put(@Req() req: Request, @Body() specialtyDTO: SpecialtyDTO): Promise<SpecialtyDTO> {
        HeaderUtil.addEntityCreatedHeaders(req.res, 'Specialty', specialtyDTO.id);
        return await this.specialtyService.update(specialtyDTO, req.user?.login);
    }

    @Put('/:id')
    @Roles(RoleType.ADMIN)
    @ApiOperation({ title: 'Update specialty with id' })
    @ApiResponse({
        status: 200,
        description: 'The record has been successfully updated.',
        type: SpecialtyDTO,
    })
    async putId(@Req() req: Request, @Body() specialtyDTO: SpecialtyDTO): Promise<SpecialtyDTO> {
        HeaderUtil.addEntityCreatedHeaders(req.res, 'Specialty', specialtyDTO.id);
        return await this.specialtyService.update(specialtyDTO, req.user?.login);
    }

    @Delete('/:id')
    @Roles(RoleType.ADMIN)
    @ApiOperation({ title: 'Delete specialty' })
    @ApiResponse({
        status: 204,
        description: 'The record has been successfully deleted.',
    })
    async deleteById(@Req() req: Request, @Param('id') id: number): Promise<void> {
        HeaderUtil.addEntityDeletedHeaders(req.res, 'Specialty', id);
        return await this.specialtyService.deleteById(id);
    }
}
