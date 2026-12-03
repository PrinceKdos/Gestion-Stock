import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsInt, IsOptional, IsString, Min } from 'class-validator';

// ?categorieId=2&recherche=clavier&enAlerte=true
export class FiltreProduitsDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  categorieId?: number;

  @IsOptional()
  @IsString()
  recherche?: string;

  @IsOptional()
  @Transform(({ value }) => (value === 'true' ? true : value === 'false' ? false : value))
  @IsBoolean()
  enAlerte?: boolean;
}
