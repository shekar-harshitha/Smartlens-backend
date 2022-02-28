import { EntityRepository, Repository } from 'typeorm';
import { State } from '../domain/state.entity';

@EntityRepository(State)
export class StateRepository extends Repository<State> {}
