import { Test, TestingModule } from '@nestjs/testing';
import request = require('supertest');
import { AppModule } from '../src/app.module';
import { INestApplication } from '@nestjs/common';
import { AuthGuard } from '../src/security/guards/auth.guard';
import { RolesGuard } from '../src/security/guards/roles.guard';
import { TaxonomyDTO } from '../src/service/dto/taxonomy.dto';
import { TaxonomyService } from '../src/service/taxonomy.service';

describe('Taxonomy Controller', () => {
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
            .overrideProvider(TaxonomyService)
            .useValue(serviceMock)
            .compile();

        app = moduleFixture.createNestApplication();
        await app.init();
    });

    it('/GET all taxonomies ', async () => {
        const getEntities: TaxonomyDTO[] = (
            await request(app.getHttpServer())
                .get('/api/taxonomies')
                .expect(200)
        ).body;

        expect(getEntities).toEqual(entityMock);
    });

    it('/GET taxonomies by id', async () => {
        const getEntity: TaxonomyDTO = (
            await request(app.getHttpServer())
                .get('/api/taxonomies/' + entityMock.id)
                .expect(200)
        ).body;

        expect(getEntity).toEqual(entityMock);
    });

    it('/POST create taxonomies', async () => {
        const createdEntity: TaxonomyDTO = (
            await request(app.getHttpServer())
                .post('/api/taxonomies')
                .send(entityMock)
                .expect(201)
        ).body;

        expect(createdEntity).toEqual(entityMock);
    });

    it('/PUT update taxonomies', async () => {
        const updatedEntity: TaxonomyDTO = (
            await request(app.getHttpServer())
                .put('/api/taxonomies')
                .send(entityMock)
                .expect(201)
        ).body;

        expect(updatedEntity).toEqual(entityMock);
    });

    it('/PUT update taxonomies from id', async () => {
        const updatedEntity: TaxonomyDTO = (
            await request(app.getHttpServer())
                .put('/api/taxonomies/' + entityMock.id)
                .send(entityMock)
                .expect(201)
        ).body;

        expect(updatedEntity).toEqual(entityMock);
    });

    it('/DELETE taxonomies', async () => {
        const deletedEntity: TaxonomyDTO = (
            await request(app.getHttpServer())
                .delete('/api/taxonomies/' + entityMock.id)
                .expect(204)
        ).body;

        expect(deletedEntity).toEqual({});
    });

    afterEach(async () => {
        await app.close();
    });
});
