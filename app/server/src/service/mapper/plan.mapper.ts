import { Plan } from '../../domain/plan.entity';
import { PlanDTO } from '../dto/plan.dto';


/**
 * A Plan mapper object.
 */
export class PlanMapper {

  static fromDTOtoEntity (entityDTO: PlanDTO): Plan {
    if (!entityDTO) {
      return;
    }
    let entity = new Plan();
    const fields = Object.getOwnPropertyNames(entityDTO);
    fields.forEach(field => {
        entity[field] = entityDTO[field];
    });
    return entity;

  }

  static fromEntityToDTO (entity: Plan): PlanDTO {
    if (!entity) {
      return;
    }
    let entityDTO = new PlanDTO();

    const fields = Object.getOwnPropertyNames(entity);

    fields.forEach(field => {
        entityDTO[field] = entity[field];
    });

    return entityDTO;
  }
}
