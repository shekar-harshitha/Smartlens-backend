import { EntityRepository, Repository } from 'typeorm';
import { ClientProvider } from '../domain/client-provider.entity';

@EntityRepository(ClientProvider)
export class ClientProviderRepository extends Repository<ClientProvider> {}
