import { EgmNpiNetwork } from '../../domain/egm-npi-network.entity';
import { EgmNpiNetworkDTO } from '../dto/egm-npi-network.dto';

/**
 * An EgmNpiNetwork mapper object.
 */
export class EgmNpiNetworkMapper {
    static fromDTOtoEntity(entityDTO: EgmNpiNetworkDTO): EgmNpiNetwork {
        if (!entityDTO) {
            return;
        }
        const entity = new EgmNpiNetwork();
        const fields = Object.getOwnPropertyNames(entityDTO);
        fields.forEach(field => {
            entity[field] = entityDTO[field];
        });
        return entity;
    }

    static fromEntityToDTO(entity: EgmNpiNetwork): EgmNpiNetworkDTO {
        if (!entity) {
            return;
        }
        const entityDTO = new EgmNpiNetworkDTO();

        const fields = Object.getOwnPropertyNames(entity);

        fields.forEach(field => {
            entityDTO[field] = entity[field];
        });

        return entityDTO;
    }
}
