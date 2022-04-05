import { IcdNpiNetwork } from '../../domain/icd-npi-network.entity';
import { IcdNpiNetworkDTO } from '../dto/icd-npi-network.dto';

/**
 * A IcdNpiNetwork mapper object.
 */
export class IcdNpiNetworkMapper {
    static fromDTOtoEntity(entityDTO: IcdNpiNetworkDTO): IcdNpiNetwork {
        if (!entityDTO) {
            return;
        }
        const entity = new IcdNpiNetwork();
        const fields = Object.getOwnPropertyNames(entityDTO);
        fields.forEach(field => {
            entity[field] = entityDTO[field];
        });
        return entity;
    }

    static fromEntityToDTO(entity: IcdNpiNetwork): IcdNpiNetworkDTO {
        if (!entity) {
            return;
        }
        const entityDTO = new IcdNpiNetworkDTO();

        const fields = Object.getOwnPropertyNames(entity);

        fields.forEach(field => {
            entityDTO[field] = entity[field];
        });

        return entityDTO;
    }
}
