import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Min } from 'class-validator';
import { FiltreBaseDto } from '../../common/dto/filtre.dto';

// ?action=SORTIE_STOCK&entite=MOUVEMENT_STOCK&utilisateurId=2&from=2026-10-01&page=1
export class FiltreLogsDto extends FiltreBaseDto {
  @IsOptional()
  @IsString()
  action?: string;

  @IsOptional()
  @IsString()
  entite?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  utilisateurId?: number;
}
