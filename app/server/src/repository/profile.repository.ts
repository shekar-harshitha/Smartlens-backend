import { EntityRepository, Repository } from 'typeorm';
import { Profile } from '../domain/profile.entity';

@EntityRepository(Profile)
export class ProfileRepository extends Repository<Profile> {
    findByClient(clientName: string) {
        return this.createQueryBuilder('profile')
            .where('profile.contract_name like :clientName', { clientName: `%${clientName.toUpperCase()}%` })
            .distinctOn(['profile.contract_name'])
            .getMany();
    }

    findDistinctContracts() {
        return this.createQueryBuilder('profile')
            .select("profile.contract_id, profile.contract_name")
            .distinctOn(['profile.contract_name'])
            .getRawMany();
    }
}
