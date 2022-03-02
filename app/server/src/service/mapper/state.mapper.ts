import { State } from '../../domain/state.entity';
import { StateDTO } from '../dto/state.dto';

/**
 * A State mapper object.
 */
export class StateMapper {
    static fromDTOtoEntity(entityDTO: StateDTO): State {
        if (!entityDTO) {
            return;
        }
        const entity = new State();
        const fields = Object.getOwnPropertyNames(entityDTO);
        fields.forEach(field => {
            entity[field] = entityDTO[field];
        });
        return entity;
    }

    static fromEntityToDTO(entity: State): StateDTO {
        if (!entity) {
            return;
        }
        const entityDTO = new StateDTO();

        const fields = Object.getOwnPropertyNames(entity);

        fields.forEach(field => {
            entityDTO[field] = entity[field];
        });

        return entityDTO;
    }
}
