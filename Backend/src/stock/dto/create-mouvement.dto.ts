import {
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { TypeMouvement } from '../../common/enums';

// Le prix et l'utilisateur ne sont PAS envoyés par le front :
// le back-end les remplit (prix du produit à cet instant, utilisateur du token)
export class CreateMouvementDto {
  @IsInt()
  @Min(1)
  produitId: number;

  @IsEnum(TypeMouvement, { message: 'type doit être ENTREE ou SORTIE' })
  type: TypeMouvement;

  @IsInt()
  @Min(1, { message: 'La quantité doit être supérieure à 0 (RG5)' })
  quantite: number;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  motif?: string;
}
