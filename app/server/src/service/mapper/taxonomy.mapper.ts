import { Taxonomy } from '../../domain/taxonomy.entity';
import { TaxonomyDTO } from '../dto/taxonomy.dto';

/**
 * A Taxonomy mapper object.
 */
export class TaxonomyMapper {
    static fromDTOtoEntity(entityDTO: TaxonomyDTO): Taxonomy {
        if (!entityDTO) {
            return;
        }
        const entity = new Taxonomy();
        const fields = Object.getOwnPropertyNames(entityDTO);
        fields.forEach(field => {
            entity[field] = entityDTO[field];
        });
        return entity;
    }

    static fromEntityToDTO(entity: Taxonomy): TaxonomyDTO {
        if (!entity) {
            return;
        }
        const entityDTO = new TaxonomyDTO();

        const fields = Object.getOwnPropertyNames(entity);

        fields.forEach(field => {
            entityDTO[field] = entity[field];
        });

        return entityDTO;
    }
}
