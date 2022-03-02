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
import { StateDTO } from '../../service/dto/state.dto';
import { StateService } from '../../service/state.service';
import { PageRequest, Page } from '../../domain/base/pagination.entity';
import { AuthGuard, Roles, RolesGuard, RoleType } from '../../security';
import { HeaderUtil } from '../../client/header-util';
import { Request } from '../../client/request';
import { LoggingInterceptor } from '../../client/interceptors/logging.interceptor';

@Controller('api/states')
@UseGuards(AuthGuard, RolesGuard)
@UseInterceptors(LoggingInterceptor, ClassSerializerInterceptor)
@ApiBearerAuth()
@ApiUseTags('states')
export class StateController {
    logger = new Logger('StateController');

    constructor(private readonly stateService: StateService) {}

    @Get('/')
    @Roles(RoleType.ADMIN)
    @ApiResponse({
        status: 200,
        description: 'List all records',
        type: StateDTO,
    })
    async getAll(@Req() req: Request): Promise<StateDTO[]> {
        const pageRequest: PageRequest = new PageRequest(req.query.page, req.query.size, req.query.sort);
        const [results, count] = await this.stateService.findAndCount({
            skip: +pageRequest.page * pageRequest.size,
            take: +pageRequest.size,
            order: pageRequest.sort.asOrder(),
        });
        HeaderUtil.addPaginationHeaders(req.res, new Page(results, count, pageRequest));
        return results;
    }

    @Get('/:id')
    @Roles(RoleType.ADMIN)
    @ApiResponse({
        status: 200,
        description: 'The found record',
        type: StateDTO,
    })
    async getOne(@Param('id') id: number): Promise<StateDTO> {
        return await this.stateService.findById(id);
    }

    @Get('/name')
    @Roles(RoleType.ADMIN)
    @ApiResponse({
        status: 200,
        description: 'The found records',
        type: StateDTO,
    })
    async searchStatesByName(@Req() req: Request): Promise<StateDTO[]> {
        const pageRequest: PageRequest = new PageRequest(req.query.page, req.query.size, req.query.sort);
        const [results, count] = await this.stateService.findByName(
            {
                skip: +pageRequest.page * pageRequest.size,
                take: +pageRequest.size,
                order: pageRequest.sort.asOrder(),
            },
            req.query.state,
        );

        HeaderUtil.addPaginationHeaders(req.res, new Page(results, count, pageRequest));
        return results;
    }

    @PostMethod('/')
    @Roles(RoleType.ADMIN)
    @ApiOperation({ title: 'Create state' })
    @ApiResponse({
        status: 201,
        description: 'The record has been successfully created.',
        type: StateDTO,
    })
    @ApiResponse({ status: 403, description: 'Forbidden.' })
    async post(@Req() req: Request, @Body() stateDTO: StateDTO): Promise<StateDTO> {
        const created = await this.stateService.save(stateDTO, req.user?.login);
        HeaderUtil.addEntityCreatedHeaders(req.res, 'State', created.id);
        return created;
    }

    @Put('/')
    @Roles(RoleType.ADMIN)
    @ApiOperation({ title: 'Update state' })
    @ApiResponse({
        status: 200,
        description: 'The record has been successfully updated.',
        type: StateDTO,
    })
    async put(@Req() req: Request, @Body() stateDTO: StateDTO): Promise<StateDTO> {
        HeaderUtil.addEntityCreatedHeaders(req.res, 'State', stateDTO.id);
        return await this.stateService.update(stateDTO, req.user?.login);
    }

    @Put('/:id')
    @Roles(RoleType.ADMIN)
    @ApiOperation({ title: 'Update state with id' })
    @ApiResponse({
        status: 200,
        description: 'The record has been successfully updated.',
        type: StateDTO,
    })
    async putId(@Req() req: Request, @Body() stateDTO: StateDTO): Promise<StateDTO> {
        HeaderUtil.addEntityCreatedHeaders(req.res, 'State', stateDTO.id);
        return await this.stateService.update(stateDTO, req.user?.login);
    }

    @Delete('/:id')
    @Roles(RoleType.ADMIN)
    @ApiOperation({ title: 'Delete state' })
    @ApiResponse({
        status: 204,
        description: 'The record has been successfully deleted.',
    })
    async deleteById(@Req() req: Request, @Param('id') id: number): Promise<void> {
        HeaderUtil.addEntityDeletedHeaders(req.res, 'State', id);
        return await this.stateService.deleteById(id);
    }
}
