import { Test, TestingModule } from '@nestjs/testing';
import request = require('supertest');
import { AppModule } from '../src/app.module';
import { INestApplication } from '@nestjs/common';
import { AuthGuard } from '../src/security/guards/auth.guard';
import { RolesGuard } from '../src/security/guards/roles.guard';
import { NpiNetworkDTO } from '../src/service/dto/npi-network.dto';
import { NpiNetworkService } from '../src/service/npi-network.service';

describe('NpiNetwork Controller', () => {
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
            .overrideProvider(NpiNetworkService)
            .useValue(serviceMock)
            .compile();

        app = moduleFixture.createNestApplication();
        await app.init();
    });

    it('/GET all npi-networks ', async () => {
        const getEntities: NpiNetworkDTO[] = (
            await request(app.getHttpServer())
                .get('/api/npi-networks')
                .expect(200)
        ).body;

        expect(getEntities).toEqual(entityMock);
    });

    it('/GET npi-networks by id', async () => {
        const getEntity: NpiNetworkDTO = (
            await request(app.getHttpServer())
                .get('/api/npi-networks/' + entityMock.id)
                .expect(200)
        ).body;

        expect(getEntity).toEqual(entityMock);
    });

    it('/POST create npi-networks', async () => {
        const createdEntity: NpiNetworkDTO = (
            await request(app.getHttpServer())
                .post('/api/npi-networks')
                .send(entityMock)
                .expect(201)
        ).body;

        expect(createdEntity).toEqual(entityMock);
    });

    it('/PUT update npi-networks', async () => {
        const updatedEntity: NpiNetworkDTO = (
            await request(app.getHttpServer())
                .put('/api/npi-networks')
                .send(entityMock)
                .expect(201)
        ).body;

        expect(updatedEntity).toEqual(entityMock);
    });

    it('/PUT update npi-networks from id', async () => {
        const updatedEntity: NpiNetworkDTO = (
            await request(app.getHttpServer())
                .put('/api/npi-networks/' + entityMock.id)
                .send(entityMock)
                .expect(201)
        ).body;

        expect(updatedEntity).toEqual(entityMock);
    });

    it('/DELETE npi-networks', async () => {
        const deletedEntity: NpiNetworkDTO = (
            await request(app.getHttpServer())
                .delete('/api/npi-networks/' + entityMock.id)
                .expect(204)
        ).body;

        expect(deletedEntity).toEqual({});
    });

    afterEach(async () => {
        await app.close();
    });
});
