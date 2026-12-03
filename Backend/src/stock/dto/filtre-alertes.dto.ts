import { Transform } from 'class-transformer';
import { IsBoolean, IsOptional } from 'class-validator';

// ?traitee=false  -> seulement les alertes encore ouvertes
export class FiltreAlertesDto {
  @IsOptional()
  @Transform(({ value }) => (value === 'true' ? true : value === 'false' ? false : value))
  @IsBoolean()
  traitee?: boolean;
}
