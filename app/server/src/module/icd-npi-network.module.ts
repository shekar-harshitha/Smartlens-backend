import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { IcdNpiNetworkController } from '../web/rest/npi-network.controller';
import { IcdNpiNetworkRepository } from '../repository/icd-npi-network.repository';
import { IcdNpiNetworkService } from '../service/icd-npi-network.service';

@Module({
    imports: [TypeOrmModule.forFeature([IcdNpiNetworkRepository])],
    controllers: [IcdNpiNetworkController],
    providers: [IcdNpiNetworkService],
    exports: [IcdNpiNetworkService],
})
export class IcdNpiNetworkModule {}
