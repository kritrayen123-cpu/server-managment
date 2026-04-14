import { IsString, IsEnum } from 'class-validator';
import { JobType } from '@prisma/client';

export class CreateJobDto {
  @IsString()
  server_id: string;

  @IsEnum(JobType)
  type: JobType;

  @IsString()
  command: string;
}