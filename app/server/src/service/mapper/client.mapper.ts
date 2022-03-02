import { Client } from '../../domain/client.entity';
import { ClientDTO } from '../dto/client.dto';

/**
 * A Client mapper object.
 */
export class ClientMapper {
    static fromDTOtoEntity(entityDTO: ClientDTO): Client {
        if (!entityDTO) {
            return;
        }
        const entity = new Client();
        const fields = Object.getOwnPropertyNames(entityDTO);
        fields.forEach(field => {
            entity[field] = entityDTO[field];
        });
        return entity;
    }

    static fromEntityToDTO(entity: Client): ClientDTO {
        if (!entity) {
            return;
        }
        const entityDTO = new ClientDTO();

        const fields = Object.getOwnPropertyNames(entity);

        fields.forEach(field => {
            entityDTO[field] = entity[field];
        });

        return entityDTO;
    }
}
