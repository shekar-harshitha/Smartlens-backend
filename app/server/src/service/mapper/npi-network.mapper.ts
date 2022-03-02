import { NpiNetwork } from '../../domain/npi-network.entity';
import { NpiNetworkDTO } from '../dto/npi-network.dto';

/**
 * A NpiNetwork mapper object.
 */
export class NpiNetworkMapper {
    static fromDTOtoEntity(entityDTO: NpiNetworkDTO): NpiNetwork {
        if (!entityDTO) {
            return;
        }
        const entity = new NpiNetwork();
        const fields = Object.getOwnPropertyNames(entityDTO);
        fields.forEach(field => {
            entity[field] = entityDTO[field];
        });
        return entity;
    }

    static fromEntityToDTO(entity: NpiNetwork): NpiNetworkDTO {
        if (!entity) {
            return;
        }
        const entityDTO = new NpiNetworkDTO();

        const fields = Object.getOwnPropertyNames(entity);

        fields.forEach(field => {
            entityDTO[field] = entity[field];
        });

        return entityDTO;
    }
}
