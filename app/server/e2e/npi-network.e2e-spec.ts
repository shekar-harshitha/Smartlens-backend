import { Test, TestingModule } from '@nestjs/testing';
import request = require('supertest');
import { AppModule } from '../src/app.module';
import { INestApplication } from '@nestjs/common';
import { AuthGuard } from '../src/security/guards/auth.guard';
import { RolesGuard } from '../src/security/guards/roles.guard';
import { IcdNpiNetworkDTO } from '../src/service/dto/icd-npi-network.dto';
import { IcdNpiNetworkService } from '../src/service/icd-npi-network.service';

describe('IcdNpiNetwork Controller', () => {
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
            .overrideProvider(IcdNpiNetworkService)
            .useValue(serviceMock)
            .compile();

        app = moduleFixture.createNestApplication();
        await app.init();
    });

    it('/GET all icd-npi-networks ', async () => {
        const getEntities: IcdNpiNetworkDTO[] = (
            await request(app.getHttpServer())
                .get('/api/icd-npi-networks')
                .expect(200)
        ).body;

        expect(getEntities).toEqual(entityMock);
    });

    it('/GET icd-npi-networks by id', async () => {
        const getEntity: IcdNpiNetworkDTO = (
            await request(app.getHttpServer())
                .get('/api/icd-npi-networks/' + entityMock.id)
                .expect(200)
        ).body;

        expect(getEntity).toEqual(entityMock);
    });

    it('/POST create icd-npi-networks', async () => {
        const createdEntity: IcdNpiNetworkDTO = (
            await request(app.getHttpServer())
                .post('/api/icd-npi-networks')
                .send(entityMock)
                .expect(201)
        ).body;

        expect(createdEntity).toEqual(entityMock);
    });

    it('/PUT update icd-npi-networks', async () => {
        const updatedEntity: IcdNpiNetworkDTO = (
            await request(app.getHttpServer())
                .put('/api/icd-npi-networks')
                .send(entityMock)
                .expect(201)
        ).body;

        expect(updatedEntity).toEqual(entityMock);
    });

    it('/PUT update icd-npi-networks from id', async () => {
        const updatedEntity: IcdNpiNetworkDTO = (
            await request(app.getHttpServer())
                .put('/api/icd-npi-networks/' + entityMock.id)
                .send(entityMock)
                .expect(201)
        ).body;

        expect(updatedEntity).toEqual(entityMock);
    });

    it('/DELETE icd-npi-networks', async () => {
        const deletedEntity: IcdNpiNetworkDTO = (
            await request(app.getHttpServer())
                .delete('/api/icd-npi-networks/' + entityMock.id)
                .expect(204)
        ).body;

        expect(deletedEntity).toEqual({});
    });

    afterEach(async () => {
        await app.close();
    });
});
