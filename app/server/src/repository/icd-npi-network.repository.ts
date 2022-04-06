import { EntityRepository, Repository } from 'typeorm';
import { IcdNpiNetwork } from '../domain/icd-npi-network.entity';

@EntityRepository(IcdNpiNetwork)
export class IcdNpiNetworkRepository extends Repository<IcdNpiNetwork> {}
