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
import { PlanDTO } from '../../service/dto/plan.dto';
import { PlanService } from '../../service/plan.service';
import { PageRequest, Page } from '../../domain/base/pagination.entity';
import { AuthGuard, Roles, RolesGuard, RoleType } from '../../security';
import { HeaderUtil } from '../../client/header-util';
import { Request } from '../../client/request';
import { LoggingInterceptor } from '../../client/interceptors/logging.interceptor';

@Controller('api/plans')
@UseGuards(AuthGuard, RolesGuard)
@UseInterceptors(LoggingInterceptor, ClassSerializerInterceptor)
@ApiBearerAuth()
@ApiUseTags('plans')
export class PlanController {
    logger = new Logger('PlanController');

    constructor(private readonly planService: PlanService) {}

    @Get('/')
    @Roles(RoleType.USER)
    @ApiResponse({
        status: 200,
        description: 'List all records',
        type: PlanDTO,
    })
    async getAll(@Req() req: Request): Promise<PlanDTO[]> {
        const pageRequest: PageRequest = new PageRequest(req.query.page, req.query.size, req.query.sort);
        const [results, count] = await this.planService.findAndCount({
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
        type: PlanDTO,
    })
    async getOne(@Param('id') id: number): Promise<PlanDTO> {
        return await this.planService.findById(id);
    }

    @PostMethod('/')
    @Roles(RoleType.ADMIN)
    @ApiOperation({ title: 'Create plan' })
    @ApiResponse({
        status: 201,
        description: 'The record has been successfully created.',
        type: PlanDTO,
    })
    @ApiResponse({ status: 403, description: 'Forbidden.' })
    async post(@Req() req: Request, @Body() planDTO: PlanDTO): Promise<PlanDTO> {
        const created = await this.planService.save(planDTO, req.user?.login);
        HeaderUtil.addEntityCreatedHeaders(req.res, 'Plan', created.id);
        return created;
    }

    @Put('/')
    @Roles(RoleType.ADMIN)
    @ApiOperation({ title: 'Update plan' })
    @ApiResponse({
        status: 200,
        description: 'The record has been successfully updated.',
        type: PlanDTO,
    })
    async put(@Req() req: Request, @Body() planDTO: PlanDTO): Promise<PlanDTO> {
        HeaderUtil.addEntityCreatedHeaders(req.res, 'Plan', planDTO.id);
        return await this.planService.update(planDTO, req.user?.login);
    }

    @Put('/:id')
    @Roles(RoleType.ADMIN)
    @ApiOperation({ title: 'Update plan with id' })
    @ApiResponse({
        status: 200,
        description: 'The record has been successfully updated.',
        type: PlanDTO,
    })
    async putId(@Req() req: Request, @Body() planDTO: PlanDTO): Promise<PlanDTO> {
        HeaderUtil.addEntityCreatedHeaders(req.res, 'Plan', planDTO.id);
        return await this.planService.update(planDTO, req.user?.login);
    }

    @Delete('/:id')
    @Roles(RoleType.ADMIN)
    @ApiOperation({ title: 'Delete plan' })
    @ApiResponse({
        status: 204,
        description: 'The record has been successfully deleted.',
    })
    async deleteById(@Req() req: Request, @Param('id') id: number): Promise<void> {
        HeaderUtil.addEntityDeletedHeaders(req.res, 'Plan', id);
        return await this.planService.deleteById(id);
    }
}
