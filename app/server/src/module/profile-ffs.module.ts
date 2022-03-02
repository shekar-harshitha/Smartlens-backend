import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProfileFfsController } from '../web/rest/profile-ffs.controller';
import { ProfileFfsRepository } from '../repository/profile-ffs.repository';
import { ProfileFfsService } from '../service/profile-ffs.service';

@Module({
    imports: [TypeOrmModule.forFeature([ProfileFfsRepository])],
    controllers: [ProfileFfsController],
    providers: [ProfileFfsService],
    exports: [ProfileFfsService],
})
export class ProfileFfsModule {}
