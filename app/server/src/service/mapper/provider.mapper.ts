import { Provider } from '../../domain/provider.entity';
import { ProviderDTO } from '../dto/provider.dto';


/**
 * A Provider mapper object.
 */
export class ProviderMapper {

  static fromDTOtoEntity (entityDTO: ProviderDTO): Provider {
    if (!entityDTO) {
      return;
    }
    let entity = new Provider();
    const fields = Object.getOwnPropertyNames(entityDTO);
    fields.forEach(field => {
        entity[field] = entityDTO[field];
    });
    return entity;

  }

  static fromEntityToDTO (entity: Provider): ProviderDTO {
    if (!entity) {
      return;
    }
    let entityDTO = new ProviderDTO();

    const fields = Object.getOwnPropertyNames(entity);

    fields.forEach(field => {
        entityDTO[field] = entity[field];
    });

    return entityDTO;
  }
}
