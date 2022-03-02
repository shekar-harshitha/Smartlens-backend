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
import { ProfileFfsDTO } from '../../service/dto/profile-ffs.dto';
import { ProfileFfsService } from '../../service/profile-ffs.service';
import { PageRequest, Page } from '../../domain/base/pagination.entity';
import { AuthGuard, Roles, RolesGuard, RoleType } from '../../security';
import { HeaderUtil } from '../../client/header-util';
import { Request } from '../../client/request';
import { LoggingInterceptor } from '../../client/interceptors/logging.interceptor';

@Controller('api/profile-ffs')
@UseGuards(AuthGuard, RolesGuard)
@UseInterceptors(LoggingInterceptor, ClassSerializerInterceptor)
@ApiBearerAuth()
@ApiUseTags('profile-ffs')
export class ProfileFfsController {
    logger = new Logger('ProfileFfsController');

    constructor(private readonly profileFfsService: ProfileFfsService) {}

    @Get('/')
    @Roles(RoleType.ADMIN)
    @ApiResponse({
        status: 200,
        description: 'List all records',
        type: ProfileFfsDTO,
    })
    async getAll(@Req() req: Request): Promise<ProfileFfsDTO[]> {
        const pageRequest: PageRequest = new PageRequest(req.query.page, req.query.size, req.query.sort);
        const [results, count] = await this.profileFfsService.findAndCount({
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
        type: ProfileFfsDTO,
    })
    async getOne(@Param('id') id: number): Promise<ProfileFfsDTO> {
        return await this.profileFfsService.findById(id);
    }

    @PostMethod('/')
    @Roles(RoleType.ADMIN)
    @ApiOperation({ title: 'Create profileFfs' })
    @ApiResponse({
        status: 201,
        description: 'The record has been successfully created.',
        type: ProfileFfsDTO,
    })
    @ApiResponse({ status: 403, description: 'Forbidden.' })
    async post(@Req() req: Request, @Body() profileFfsDTO: ProfileFfsDTO): Promise<ProfileFfsDTO> {
        const created = await this.profileFfsService.save(profileFfsDTO, req.user?.login);
        HeaderUtil.addEntityCreatedHeaders(req.res, 'ProfileFfs', created.id);
        return created;
    }

    @Put('/')
    @Roles(RoleType.ADMIN)
    @ApiOperation({ title: 'Update profileFfs' })
    @ApiResponse({
        status: 200,
        description: 'The record has been successfully updated.',
        type: ProfileFfsDTO,
    })
    async put(@Req() req: Request, @Body() profileFfsDTO: ProfileFfsDTO): Promise<ProfileFfsDTO> {
        HeaderUtil.addEntityCreatedHeaders(req.res, 'ProfileFfs', profileFfsDTO.id);
        return await this.profileFfsService.update(profileFfsDTO, req.user?.login);
    }

    @Put('/:id')
    @Roles(RoleType.ADMIN)
    @ApiOperation({ title: 'Update profileFfs with id' })
    @ApiResponse({
        status: 200,
        description: 'The record has been successfully updated.',
        type: ProfileFfsDTO,
    })
    async putId(@Req() req: Request, @Body() profileFfsDTO: ProfileFfsDTO): Promise<ProfileFfsDTO> {
        HeaderUtil.addEntityCreatedHeaders(req.res, 'ProfileFfs', profileFfsDTO.id);
        return await this.profileFfsService.update(profileFfsDTO, req.user?.login);
    }

    @Delete('/:id')
    @Roles(RoleType.ADMIN)
    @ApiOperation({ title: 'Delete profileFfs' })
    @ApiResponse({
        status: 204,
        description: 'The record has been successfully deleted.',
    })
    async deleteById(@Req() req: Request, @Param('id') id: number): Promise<void> {
        HeaderUtil.addEntityDeletedHeaders(req.res, 'ProfileFfs', id);
        return await this.profileFfsService.deleteById(id);
    }
}
