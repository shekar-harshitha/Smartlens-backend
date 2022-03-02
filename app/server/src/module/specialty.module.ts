import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SpecialtyController } from '../web/rest/specialty.controller';
import { SpecialtyRepository } from '../repository/specialty.repository';
import { SpecialtyService } from '../service/specialty.service';

@Module({
    imports: [TypeOrmModule.forFeature([SpecialtyRepository])],
    controllers: [SpecialtyController],
    providers: [SpecialtyService],
    exports: [SpecialtyService],
})
export class SpecialtyModule {}
