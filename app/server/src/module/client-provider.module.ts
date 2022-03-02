import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ClientProviderController } from '../web/rest/client-provider.controller';
import { ClientProviderRepository } from '../repository/client-provider.repository';
import { ClientProviderService } from '../service/client-provider.service';


@Module({
  imports: [TypeOrmModule.forFeature([ClientProviderRepository])],
  controllers: [ClientProviderController],
  providers: [ClientProviderService],
  exports: [ClientProviderService],
})
export class ClientProviderModule {}
