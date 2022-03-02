import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NpiNetworkController } from '../web/rest/npi-network.controller';
import { NpiNetworkRepository } from '../repository/npi-network.repository';
import { NpiNetworkService } from '../service/npi-network.service';

@Module({
    imports: [TypeOrmModule.forFeature([NpiNetworkRepository])],
    controllers: [NpiNetworkController],
    providers: [NpiNetworkService],
    exports: [NpiNetworkService],
})
export class NpiNetworkModule {}
