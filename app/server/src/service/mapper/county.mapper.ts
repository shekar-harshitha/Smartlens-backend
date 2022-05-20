import { County } from '../../domain/county.entity';
import { CountyDTO } from '../dto/county.dto';


/**
 * A County mapper object.
 */
export class CountyMapper {

  static fromDTOtoEntity (entityDTO: CountyDTO): County {
    if (!entityDTO) {
      return;
    }
    let entity = new County();
    const fields = Object.getOwnPropertyNames(entityDTO);
    fields.forEach(field => {
        entity[field] = entityDTO[field];
    });
    return entity;

  }

  static fromEntityToDTO (entity: County): CountyDTO {
    if (!entity) {
      return;
    }
    let entityDTO = new CountyDTO();

    const fields = Object.getOwnPropertyNames(entity);

    fields.forEach(field => {
        entityDTO[field] = entity[field];
    });

    return entityDTO;
  }
}
