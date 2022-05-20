import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CountyController } from '../web/rest/county.controller';
import { CountyRepository } from '../repository/county.repository';
import { CountyService } from '../service/county.service';


@Module({
  imports: [TypeOrmModule.forFeature([CountyRepository])],
  controllers: [CountyController],
  providers: [CountyService],
  exports: [CountyService],
})
export class CountyModule {}
