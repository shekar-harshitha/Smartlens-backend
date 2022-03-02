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
import { TaxonomyDTO } from '../../service/dto/taxonomy.dto';
import { TaxonomyService } from '../../service/taxonomy.service';
import { PageRequest, Page } from '../../domain/base/pagination.entity';
import { AuthGuard, Roles, RolesGuard, RoleType } from '../../security';
import { HeaderUtil } from '../../client/header-util';
import { Request } from '../../client/request';
import { LoggingInterceptor } from '../../client/interceptors/logging.interceptor';

@Controller('api/taxonomies')
@UseGuards(AuthGuard, RolesGuard)
@UseInterceptors(LoggingInterceptor, ClassSerializerInterceptor)
@ApiBearerAuth()
@ApiUseTags('taxonomies')
export class TaxonomyController {
    logger = new Logger('TaxonomyController');

    constructor(private readonly taxonomyService: TaxonomyService) {}

    @Get('/')
    @Roles(RoleType.USER)
    @ApiResponse({
        status: 200,
        description: 'List all records',
        type: TaxonomyDTO,
    })
    async getAll(@Req() req: Request): Promise<TaxonomyDTO[]> {
        const pageRequest: PageRequest = new PageRequest(req.query.page, req.query.size, req.query.sort);
        const [results, count] = await this.taxonomyService.findAndCount({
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
        type: TaxonomyDTO,
    })
    async getOne(@Param('id') id: number): Promise<TaxonomyDTO> {
        return await this.taxonomyService.findById(id);
    }

    @PostMethod('/')
    @Roles(RoleType.ADMIN)
    @ApiOperation({ title: 'Create taxonomy' })
    @ApiResponse({
        status: 201,
        description: 'The record has been successfully created.',
        type: TaxonomyDTO,
    })
    @ApiResponse({ status: 403, description: 'Forbidden.' })
    async post(@Req() req: Request, @Body() taxonomyDTO: TaxonomyDTO): Promise<TaxonomyDTO> {
        const created = await this.taxonomyService.save(taxonomyDTO, req.user?.login);
        HeaderUtil.addEntityCreatedHeaders(req.res, 'Taxonomy', created.id);
        return created;
    }

    @Put('/')
    @Roles(RoleType.ADMIN)
    @ApiOperation({ title: 'Update taxonomy' })
    @ApiResponse({
        status: 200,
        description: 'The record has been successfully updated.',
        type: TaxonomyDTO,
    })
    async put(@Req() req: Request, @Body() taxonomyDTO: TaxonomyDTO): Promise<TaxonomyDTO> {
        HeaderUtil.addEntityCreatedHeaders(req.res, 'Taxonomy', taxonomyDTO.id);
        return await this.taxonomyService.update(taxonomyDTO, req.user?.login);
    }

    @Put('/:id')
    @Roles(RoleType.ADMIN)
    @ApiOperation({ title: 'Update taxonomy with id' })
    @ApiResponse({
        status: 200,
        description: 'The record has been successfully updated.',
        type: TaxonomyDTO,
    })
    async putId(@Req() req: Request, @Body() taxonomyDTO: TaxonomyDTO): Promise<TaxonomyDTO> {
        HeaderUtil.addEntityCreatedHeaders(req.res, 'Taxonomy', taxonomyDTO.id);
        return await this.taxonomyService.update(taxonomyDTO, req.user?.login);
    }

    @Delete('/:id')
    @Roles(RoleType.ADMIN)
    @ApiOperation({ title: 'Delete taxonomy' })
    @ApiResponse({
        status: 204,
        description: 'The record has been successfully deleted.',
    })
    async deleteById(@Req() req: Request, @Param('id') id: number): Promise<void> {
        HeaderUtil.addEntityDeletedHeaders(req.res, 'Taxonomy', id);
        return await this.taxonomyService.deleteById(id);
    }
}
