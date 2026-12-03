import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, Min } from 'class-validator';
import { FiltreBaseDto } from '../../common/dto/filtre.dto';
import { TypeMouvement } from '../../common/enums';

// ?produitId=3&type=SORTIE&from=2026-10-01&to=2026-10-31&page=1&limit=50
export class FiltreMouvementsDto extends FiltreBaseDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  produitId?: number;

  @IsOptional()
  @IsEnum(TypeMouvement)
  type?: TypeMouvement;
}
