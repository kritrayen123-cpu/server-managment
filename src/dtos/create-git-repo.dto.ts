import { IsString, IsOptional } from 'class-validator';

export class CreateGitRepoDto {
  @IsString()
  repo_url: string;

  @IsOptional()
  @IsString()
  branch?: string;

  @IsString()
  local_path: string;
}
