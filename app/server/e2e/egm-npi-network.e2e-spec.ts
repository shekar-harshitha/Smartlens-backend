import { Test, TestingModule } from '@nestjs/testing';
import request = require('supertest');
import { AppModule } from '../src/app.module';
import { INestApplication } from '@nestjs/common';
import { AuthGuard } from '../src/security/guards/auth.guard';
import { RolesGuard } from '../src/security/guards/roles.guard';
import { EgmNpiNetworkDTO } from '../src/service/dto/egm-npi-network.dto';
import { EgmNpiNetworkService } from '../src/service/egm-npi-network.service';

describe('EgmNpiNetwork Controller', () => {
    let app: INestApplication;

    const authGuardMock = { canActivate: (): any => true };
    const rolesGuardMock = { canActivate: (): any => true };
    const entityMock: any = {
        id: 'entityId',
    };

    const serviceMock = {
        findById: (): any => entityMock,
        findAndCount: (): any => [entityMock, 0],
        save: (): any => entityMock,
        update: (): any => entityMock,
        deleteById: (): any => entityMock,
    };

    beforeEach(async () => {
        const moduleFixture: TestingModule = await Test.createTestingModule({
            imports: [AppModule],
        })
            .overrideGuard(AuthGuard)
            .useValue(authGuardMock)
            .overrideGuard(RolesGuard)
            .useValue(rolesGuardMock)
            .overrideProvider(EgmNpiNetworkService)
            .useValue(serviceMock)
            .compile();

        app = moduleFixture.createNestApplication();
        await app.init();
    });

    it('/GET all egm-npi-networks ', async () => {
        const getEntities: EgmNpiNetworkDTO[] = (
            await request(app.getHttpServer())
                .get('/api/egm-npi-networks')
                .expect(200)
        ).body;

        expect(getEntities).toEqual(entityMock);
    });

    it('/GET egm-npi-networks by id', async () => {
        const getEntity: EgmNpiNetworkDTO = (
            await request(app.getHttpServer())
                .get('/api/egm-npi-networks/' + entityMock.id)
                .expect(200)
        ).body;

        expect(getEntity).toEqual(entityMock);
    });

    it('/POST create egm-npi-networks', async () => {
        const createdEntity: EgmNpiNetworkDTO = (
            await request(app.getHttpServer())
                .post('/api/egm-npi-networks')
                .send(entityMock)
                .expect(201)
        ).body;

        expect(createdEntity).toEqual(entityMock);
    });

    it('/PUT update egm-npi-networks', async () => {
        const updatedEntity: EgmNpiNetworkDTO = (
            await request(app.getHttpServer())
                .put('/api/egm-npi-networks')
                .send(entityMock)
                .expect(201)
        ).body;

        expect(updatedEntity).toEqual(entityMock);
    });

    it('/PUT update egm-npi-networks from id', async () => {
        const updatedEntity: EgmNpiNetworkDTO = (
            await request(app.getHttpServer())
                .put('/api/egm-npi-networks/' + entityMock.id)
                .send(entityMock)
                .expect(201)
        ).body;

        expect(updatedEntity).toEqual(entityMock);
    });

    it('/DELETE egm-npi-networks', async () => {
        const deletedEntity: EgmNpiNetworkDTO = (
            await request(app.getHttpServer())
                .delete('/api/egm-npi-networks/' + entityMock.id)
                .expect(204)
        ).body;

        expect(deletedEntity).toEqual({});
    });

    afterEach(async () => {
        await app.close();
    });
});
