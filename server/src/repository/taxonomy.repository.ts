import { EntityRepository, Repository } from 'typeorm';
import { Taxonomy } from '../domain/taxonomy.entity';

@EntityRepository(Taxonomy)
export class TaxonomyRepository extends Repository<Taxonomy> {}
