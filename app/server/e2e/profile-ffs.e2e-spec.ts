import { Test, TestingModule } from '@nestjs/testing';
import request = require('supertest');
import { AppModule } from '../src/app.module';
import { INestApplication } from '@nestjs/common';
import { AuthGuard } from '../src/security/guards/auth.guard';
import { RolesGuard } from '../src/security/guards/roles.guard';
import { ProfileFfsDTO } from '../src/service/dto/profile-ffs.dto';
import { ProfileFfsService } from '../src/service/profile-ffs.service';

describe('ProfileFfs Controller', () => {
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
            .overrideProvider(ProfileFfsService)
            .useValue(serviceMock)
            .compile();

        app = moduleFixture.createNestApplication();
        await app.init();
    });

    it('/GET all profile-ffs ', async () => {
        const getEntities: ProfileFfsDTO[] = (
            await request(app.getHttpServer())
                .get('/api/profile-ffs')
                .expect(200)
        ).body;

        expect(getEntities).toEqual(entityMock);
    });

    it('/GET profile-ffs by id', async () => {
        const getEntity: ProfileFfsDTO = (
            await request(app.getHttpServer())
                .get('/api/profile-ffs/' + entityMock.id)
                .expect(200)
        ).body;

        expect(getEntity).toEqual(entityMock);
    });

    it('/POST create profile-ffs', async () => {
        const createdEntity: ProfileFfsDTO = (
            await request(app.getHttpServer())
                .post('/api/profile-ffs')
                .send(entityMock)
                .expect(201)
        ).body;

        expect(createdEntity).toEqual(entityMock);
    });

    it('/PUT update profile-ffs', async () => {
        const updatedEntity: ProfileFfsDTO = (
            await request(app.getHttpServer())
                .put('/api/profile-ffs')
                .send(entityMock)
                .expect(201)
        ).body;

        expect(updatedEntity).toEqual(entityMock);
    });

    it('/PUT update profile-ffs from id', async () => {
        const updatedEntity: ProfileFfsDTO = (
            await request(app.getHttpServer())
                .put('/api/profile-ffs/' + entityMock.id)
                .send(entityMock)
                .expect(201)
        ).body;

        expect(updatedEntity).toEqual(entityMock);
    });

    it('/DELETE profile-ffs', async () => {
        const deletedEntity: ProfileFfsDTO = (
            await request(app.getHttpServer())
                .delete('/api/profile-ffs/' + entityMock.id)
                .expect(204)
        ).body;

        expect(deletedEntity).toEqual({});
    });

    afterEach(async () => {
        await app.close();
    });
});
