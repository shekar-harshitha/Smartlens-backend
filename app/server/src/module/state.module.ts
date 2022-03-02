import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StateController } from '../web/rest/state.controller';
import { StateRepository } from '../repository/state.repository';
import { StateService } from '../service/state.service';

@Module({
    imports: [TypeOrmModule.forFeature([StateRepository])],
    controllers: [StateController],
    providers: [StateService],
    exports: [StateService],
})
export class StateModule {}
