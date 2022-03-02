import { MigrationInterface, QueryRunner, getRepository } from 'typeorm';
import { Client } from '../domain/client.entity';
import { Region } from '../domain/region.entity';
import { State } from '../domain/state.entity';
import { User } from '../domain/user.entity';
import { transformPassword } from '../security';
import { Authority } from '../domain/authority.entity';

export class SeedUsersRoles1570200490072 implements MigrationInterface {
    role1: Authority = { name: 'ROLE_ADMIN' };
    role2: Authority = { name: 'ROLE_USER' };

    defaultClient: Client = {
        name: 'iQuartic',
        plans: [],
        users: [],
    };

    // eslint-disable-next-line
  public async up(queryRunner: QueryRunner): Promise<any> {

        const regionRepository = getRepository('region');
        const stateRepository = getRepository('state');
        // eslint-disable-next-line
        const states = require('./states.json');

        for (const regionStates of states) {
            const region: Region = { name: regionStates.region, states: [] };
            const savedRegion = await regionRepository.save(region);
            for (const regionState of regionStates.states) {
                const newState: State = { name: regionState.name, region: savedRegion };
                await stateRepository.save(newState);
            }
        }

        const clientRepository = getRepository('client');
        const client = await clientRepository.save(this.defaultClient);

        const authorityRepository = getRepository('nhi_authority');

        const adminRole = await authorityRepository.save(this.role1);
        const userRole = await authorityRepository.save(this.role2);

        const userRepository = getRepository('nhi_user');
        const user1: User = {
            login: 'system',
            password: 'systemIQ',
            firstName: 'System',
            lastName: 'System',
            email: 'system@localhost.it',
            imageUrl: '',
            activated: true,
            langKey: 'en',
            createdBy: 'system',
            lastModifiedBy: 'system',
            client,
        };

        const user2: User = {
            login: 'anonymoususer',
            password: 'anonymoususerIQ',
            firstName: 'Anonymous',
            lastName: 'User',
            email: 'anonymoususer@localhost.it',
            imageUrl: '',
            activated: true,
            langKey: 'en',
            createdBy: 'system',
            lastModifiedBy: 'system',
            client,
        };

        const user3: User = {
            login: 'admin',
            password: 'adminIQ',
            firstName: 'Administrator',
            lastName: 'Administrator',
            email: 'admin@localhost.it',
            imageUrl: '',
            activated: true,
            langKey: 'en',
            createdBy: 'system',
            lastModifiedBy: 'system',
            client,
        };

        const user4: User = {
            login: 'user',
            password: 'userIQ',
            firstName: 'User',
            lastName: 'User',
            email: 'user@localhost.it',
            imageUrl: '',
            activated: true,
            langKey: 'en',
            createdBy: 'system',
            lastModifiedBy: 'system',
            client,
        };
        user1.authorities = [adminRole, userRole];
        user3.authorities = [adminRole, userRole];
        user4.authorities = [userRole];

        await Promise.all([user1, user2, user3, user4].map(u => transformPassword(u)));

        await userRepository.save([user1, user2, user3, user4]);
    }

    // eslint-disable-next-line
  public async down(queryRunner: QueryRunner): Promise<any> { }
}
