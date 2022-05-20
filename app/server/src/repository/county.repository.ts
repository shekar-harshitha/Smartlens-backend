import { EntityRepository, Repository } from 'typeorm';
import { County } from '../domain/county.entity';

@EntityRepository(County)
export class CountyRepository extends Repository<County> {}
