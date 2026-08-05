import { Controller, Post, Get, Param, Body, UseGuards } from '@nestjs/common';
import { JobService } from './job.service';
import { CreateJobDto } from '../dtos/create-job.dto';
import { JwtGuard } from '../auth/jwt.guard';
import { GetUser } from '../auth/get-user.decorator';

@UseGuards(JwtGuard)
@Controller('jobs')
export class JobController {
  constructor(private jobService: JobService) {}

  // POST /jobs  — create and queue a job
  @Post()
  create(@GetUser('id') userId: string, @Body() dto: CreateJobDto) {
    return this.jobService.create(userId, dto);
  }

  // GET /jobs/server/:serverId — all jobs for a server
  @Get('server/:serverId')
  findAll(@Param('serverId') serverId: string) {
    return this.jobService.findAll(serverId);
  }

  // GET /jobs/:id — one job (to poll status)
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.jobService.findOne(id);
  }
}
