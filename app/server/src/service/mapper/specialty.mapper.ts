import { Specialty } from '../../domain/specialty.entity';
import { SpecialtyDTO } from '../dto/specialty.dto';

/**
 * A Specialty mapper object.
 */
export class SpecialtyMapper {
    static fromDTOtoEntity(entityDTO: SpecialtyDTO): Specialty {
        if (!entityDTO) {
            return;
        }
        const entity = new Specialty();
        const fields = Object.getOwnPropertyNames(entityDTO);
        fields.forEach(field => {
            entity[field] = entityDTO[field];
        });
        return entity;
    }

    static fromEntityToDTO(entity: Specialty): SpecialtyDTO {
        if (!entity) {
            return;
        }
        const entityDTO = new SpecialtyDTO();

        const fields = Object.getOwnPropertyNames(entity);

        fields.forEach(field => {
            entityDTO[field] = entity[field];
        });

        return entityDTO;
    }
}
