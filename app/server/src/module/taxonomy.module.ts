import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TaxonomyController } from '../web/rest/taxonomy.controller';
import { TaxonomyRepository } from '../repository/taxonomy.repository';
import { TaxonomyService } from '../service/taxonomy.service';

@Module({
    imports: [TypeOrmModule.forFeature([TaxonomyRepository])],
    controllers: [TaxonomyController],
    providers: [TaxonomyService],
    exports: [TaxonomyService],
})
export class TaxonomyModule {}
