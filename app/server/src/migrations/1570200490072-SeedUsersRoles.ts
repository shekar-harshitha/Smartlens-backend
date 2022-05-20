import { MigrationInterface, QueryRunner, getRepository } from 'typeorm';
import { Client } from '../domain/client.entity';
import { Contract } from '../domain/contract.entity';
import { Region } from '../domain/region.entity';
import { State } from '../domain/state.entity';
import { User } from '../domain/user.entity';
import { transformPassword } from '../security';
import { Authority } from '../domain/authority.entity';

export class SeedUsersRoles1570200490072 implements MigrationInterface {
    role1: Authority = { name: 'ROLE_ADMIN' };
    role2: Authority = { name: 'ROLE_CLIENT' };
    role3: Authority = { name: 'ROLE_USER' };
    

    defaultClient: Client = {
        name: 'iQuartic',
        //contractOrg: 'iQuartic',
        contracts: [],
        users: [],
    };

    quartzClient: Client = {
        name: 'University of Wisconsin Hospitals and Clincs Autho',
        //contractOrg: 'University of Wisconsin Hospitals and Clincs Autho',
        contracts: [],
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
                const newState: State = { name: regionState.name, region: savedRegion, abbreviation: '', counties: [] };
                await stateRepository.save(newState);
            }
        }

        const clientRepository = getRepository('client');
        const defaultClient = await clientRepository.save(this.defaultClient);
        const quartzClient = await clientRepository.save(this.quartzClient);

        const authorityRepository = getRepository('nhi_authority');

        const adminRole = await authorityRepository.save(this.role1);
        const clientRole = await authorityRepository.save(this.role2);
        const userRole = await authorityRepository.save(this.role3);

        const contract1: Contract = {
            contractName: 'QUARTZ HEALTH PLAN MN CORPORATION',
            contractId: 'H9834',
            client: quartzClient,
        };
    
        const contract2: Contract = {
            contractName: 'QUARTZ HEALTH PLAN CORPORATION',
            contractId: 'H5262',
            client: quartzClient,
        };
        const contractRepository = getRepository('contract');
        const savedContract1 = await contractRepository.save(contract1);
        const savedContract2 = await contractRepository.save(contract2);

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
            client: defaultClient,
            // contracts: []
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
            client: defaultClient,
            // contracts: []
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
            client: defaultClient,
            // contracts: []
        };

        const user4: User = {
            login: 'client',
            password: 'clientIQ',
            firstName: 'Client',
            lastName: 'Client',
            email: 'client@localhost.it',
            imageUrl: '',
            activated: true,
            langKey: 'en',
            createdBy: 'system',
            lastModifiedBy: 'system',
            client: quartzClient,
            // contracts: []
        };

        const user5: User = {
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
            client: quartzClient,
            // contracts: [savedContract1, savedContract2]
        };

        user1.authorities = [adminRole, userRole];
        user3.authorities = [adminRole, userRole];
        user4.authorities = [clientRole, userRole];
        user5.authorities = [userRole];

        await Promise.all([user1, user2, user3, user4, user5].map(u => transformPassword(u)));

        await userRepository.save([user1, user2, user3, user4, user5]);
    }

    // eslint-disable-next-line
  public async down(queryRunner: QueryRunner): Promise<any> { }
}
