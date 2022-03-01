import { EntityRepository, Repository } from 'typeorm';
import { ProfileFfs } from '../domain/profile-ffs.entity';

@EntityRepository(ProfileFfs)
export class ProfileFfsRepository extends Repository<ProfileFfs> {}
