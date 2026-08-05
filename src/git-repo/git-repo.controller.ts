import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Body,
  UseGuards,
} from '@nestjs/common';
import { GitRepoService } from './git-repo.service';
import { CreateGitRepoDto } from '../dtos/create-git-repo.dto';
import { JwtGuard } from '../auth/jwt.guard';
import { GetUser } from '../auth/get-user.decorator';
import { JobService } from '../job/job.service';

@UseGuards(JwtGuard)
@Controller('servers/:serverId/repos')
export class GitRepoController {
  constructor(
    private gitRepoService: GitRepoService,
    private jobService: JobService,
  ) {}

  @Post()
  async create(
    @GetUser('id') userId: string,
    @Param('serverId') serverId: string,
    @Body() dto: CreateGitRepoDto,
  ) {
    const repo = await this.gitRepoService.create(userId, serverId, dto);

    // Create a job to deploy the git repository
    await this.jobService.create(userId, {
      server_id: serverId,
      type: 'GIT_DEPLOY',
      command: `${dto.repo_url}|${dto.branch || 'main'}|${dto.local_path}`,
    });

    return repo;
  }

  @Get()
  findAll(@GetUser('id') userId: string, @Param('serverId') serverId: string) {
    return this.gitRepoService.findAll(userId, serverId);
  }

  @Get(':repoId')
  findOne(
    @GetUser('id') userId: string,
    @Param('serverId') serverId: string,
    @Param('repoId') repoId: string,
  ) {
    return this.gitRepoService.findOne(userId, serverId, repoId);
  }

  @Delete(':repoId')
  remove(
    @GetUser('id') userId: string,
    @Param('serverId') serverId: string,
    @Param('repoId') repoId: string,
  ) {
    return this.gitRepoService.remove(userId, serverId, repoId);
  }
}
