import { EntityRepository, Repository } from 'typeorm';
import { NpiNetwork } from '../domain/npi-network.entity';

@EntityRepository(NpiNetwork)
export class NpiNetworkRepository extends Repository<NpiNetwork> {}
