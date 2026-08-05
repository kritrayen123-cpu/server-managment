import { IsString, IsOptional } from 'class-validator';

export class CreateTechInstallDto {
  @IsString()
  tech_name: string;

  @IsOptional()
  @IsString()
  version?: string;
}
