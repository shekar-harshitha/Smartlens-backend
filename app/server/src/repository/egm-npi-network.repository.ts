import { EntityRepository, Repository } from 'typeorm';
import { EgmNpiNetwork } from '../domain/egm-npi-network.entity';

@EntityRepository(EgmNpiNetwork)
export class EgmNpiNetworkRepository extends Repository<EgmNpiNetwork> {}
