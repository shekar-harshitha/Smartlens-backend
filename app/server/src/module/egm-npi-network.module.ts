import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EgmNpiNetworkController } from '../web/rest/egm-network.controller';
import { EgmNpiNetworkRepository } from '../repository/egm-npi-network.repository';
import { EgmNpiNetworkService } from '../service/egm-npi-network.service';

@Module({
    imports: [TypeOrmModule.forFeature([EgmNpiNetworkRepository])],
    controllers: [EgmNpiNetworkController],
    providers: [EgmNpiNetworkService],
    exports: [EgmNpiNetworkService],
})
export class EgmNpiNetworkModule {}
