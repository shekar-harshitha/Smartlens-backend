import { ClientProvider } from '../../domain/client-provider.entity';
import { ClientProviderDTO } from '../dto/client-provider.dto';


/**
 * A ClientProvider mapper object.
 */
export class ClientProviderMapper {

  static fromDTOtoEntity (entityDTO: ClientProviderDTO): ClientProvider {
    if (!entityDTO) {
      return;
    }
    let entity = new ClientProvider();
    const fields = Object.getOwnPropertyNames(entityDTO);
    fields.forEach(field => {
        entity[field] = entityDTO[field];
    });
    return entity;

  }

  static fromEntityToDTO (entity: ClientProvider): ClientProviderDTO {
    if (!entity) {
      return;
    }
    let entityDTO = new ClientProviderDTO();

    const fields = Object.getOwnPropertyNames(entity);

    fields.forEach(field => {
        entityDTO[field] = entity[field];
    });

    return entityDTO;
  }
}
