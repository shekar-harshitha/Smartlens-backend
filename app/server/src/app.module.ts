import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './module/auth.module';
import { ormConfig } from './orm.config';
import { ClientModule } from './module/client.module';
import { StateModule } from './module/state.module';
import { RegionModule } from './module/region.module';
import { SpecialtyModule } from './module/specialty.module';
import { TaxonomyModule } from './module/taxonomy.module';
import { EgmNpiNetworkModule } from './module/egm-npi-network.module';
import { ProfileModule } from './module/profile.module';
import { ProfileFfsModule } from './module/profile-ffs.module';
import { ClientProviderModule } from './module/client-provider.module';
import { EnrollmentModule } from './module/enrollment.module';
import { ContractModule } from './module/contract.module';
import { ProviderModule } from './module/provider.module';
import { CountyModule } from './module/county.module';
// import { IcdNpiNetworkModule } from './module/icd-npi-network.module';
// jhipster-needle-add-entity-module-to-main-import - JHipster will import entity modules here, do not remove
// jhipster-needle-add-controller-module-to-main-import - JHipster will import controller modules here, do not remove
// jhipster-needle-add-service-module-to-main-import - JHipster will import service modules here, do not remove

@Module({
    imports: [
        TypeOrmModule.forRootAsync({ useFactory: ormConfig }),
        AuthModule,
        ClientModule,
        StateModule,
        RegionModule,
        SpecialtyModule,
        TaxonomyModule,
        EgmNpiNetworkModule,
        ProfileModule,
        ProfileFfsModule,
        ClientProviderModule,
        EnrollmentModule,
        ContractModule,
        ProviderModule,
        CountyModule,
        // IcdNpiNetworkModule,  # remove to avoid losing indexes
        // jhipster-needle-add-entity-module-to-main - JHipster will add entity modules here, do not remove
    ],
    controllers: [
        // jhipster-needle-add-controller-module-to-main - JHipster will add controller modules here, do not remove
    ],
    providers: [
        // jhipster-needle-add-service-module-to-main - JHipster will add service modules here, do not remove
    ],
})
export class AppModule {}
