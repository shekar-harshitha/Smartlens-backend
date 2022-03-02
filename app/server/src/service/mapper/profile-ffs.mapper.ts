import { ProfileFfs } from '../../domain/profile-ffs.entity';
import { ProfileFfsDTO } from '../dto/profile-ffs.dto';

/**
 * A ProfileFfs mapper object.
 */
export class ProfileFfsMapper {
    static fromDTOtoEntity(entityDTO: ProfileFfsDTO): ProfileFfs {
        if (!entityDTO) {
            return;
        }
        const entity = new ProfileFfs();
        const fields = Object.getOwnPropertyNames(entityDTO);
        fields.forEach(field => {
            entity[field] = entityDTO[field];
        });
        return entity;
    }

    static fromEntityToDTO(entity: ProfileFfs): ProfileFfsDTO {
        if (!entity) {
            return;
        }
        const entityDTO = new ProfileFfsDTO();

        const fields = Object.getOwnPropertyNames(entity);

        fields.forEach(field => {
            entityDTO[field] = entity[field];
        });

        return entityDTO;
    }
}
