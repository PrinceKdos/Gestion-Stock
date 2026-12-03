import { Type } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

// Le stock initial n'est pas saisi ici : il augmente via une ENTREE de stock (traçabilité)
export class CreateProduitDto {
  @IsString()
  @IsOptional()
  @MaxLength(50)
  reference?: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  nom: string;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  prix: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  seuilAlerte?: number;

  @IsInt()
  @Min(1)
  categorieId: number;
}
