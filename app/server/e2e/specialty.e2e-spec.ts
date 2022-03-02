import { Test, TestingModule } from '@nestjs/testing';
import request = require('supertest');
import { AppModule } from '../src/app.module';
import { INestApplication } from '@nestjs/common';
import { AuthGuard } from '../src/security/guards/auth.guard';
import { RolesGuard } from '../src/security/guards/roles.guard';
import { SpecialtyDTO } from '../src/service/dto/specialty.dto';
import { SpecialtyService } from '../src/service/specialty.service';

describe('Specialty Controller', () => {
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
            .overrideProvider(SpecialtyService)
            .useValue(serviceMock)
            .compile();

        app = moduleFixture.createNestApplication();
        await app.init();
    });

    it('/GET all specialties ', async () => {
        const getEntities: SpecialtyDTO[] = (
            await request(app.getHttpServer())
                .get('/api/specialties')
                .expect(200)
        ).body;

        expect(getEntities).toEqual(entityMock);
    });

    it('/GET specialties by id', async () => {
        const getEntity: SpecialtyDTO = (
            await request(app.getHttpServer())
                .get('/api/specialties/' + entityMock.id)
                .expect(200)
        ).body;

        expect(getEntity).toEqual(entityMock);
    });

    it('/POST create specialties', async () => {
        const createdEntity: SpecialtyDTO = (
            await request(app.getHttpServer())
                .post('/api/specialties')
                .send(entityMock)
                .expect(201)
        ).body;

        expect(createdEntity).toEqual(entityMock);
    });

    it('/PUT update specialties', async () => {
        const updatedEntity: SpecialtyDTO = (
            await request(app.getHttpServer())
                .put('/api/specialties')
                .send(entityMock)
                .expect(201)
        ).body;

        expect(updatedEntity).toEqual(entityMock);
    });

    it('/PUT update specialties from id', async () => {
        const updatedEntity: SpecialtyDTO = (
            await request(app.getHttpServer())
                .put('/api/specialties/' + entityMock.id)
                .send(entityMock)
                .expect(201)
        ).body;

        expect(updatedEntity).toEqual(entityMock);
    });

    it('/DELETE specialties', async () => {
        const deletedEntity: SpecialtyDTO = (
            await request(app.getHttpServer())
                .delete('/api/specialties/' + entityMock.id)
                .expect(204)
        ).body;

        expect(deletedEntity).toEqual({});
    });

    afterEach(async () => {
        await app.close();
    });
});
