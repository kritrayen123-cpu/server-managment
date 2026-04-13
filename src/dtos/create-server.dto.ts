import { IsString, IsInt, IsOptional, Min, Max } from 'class-validator';

export class CreateServerDto {
  @IsString()
  hostname: string;

  @IsInt()
  @Min(1)
  @Max(65535)
  @IsOptional()
  ssh_port: number = 22;

  @IsString()
  ssh_username: string;

  @IsString()
  @IsOptional()
  ssh_password?: string;

  @IsString()
  @IsOptional()
  ssh_key?: string;

  @IsString()
  @IsOptional()
  description?: string;
}