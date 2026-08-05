import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Body,
  UseGuards,
} from '@nestjs/common';
import { TechInstallService } from './tech-install.service';
import { CreateTechInstallDto } from '../dtos/create-tech-install.dto';
import { JwtGuard } from '../auth/jwt.guard';
import { GetUser } from '../auth/get-user.decorator';
import { JobService } from '../job/job.service';

@UseGuards(JwtGuard)
@Controller('servers/:serverId/tech')
export class TechInstallController {
  constructor(
    private techInstallService: TechInstallService,
    private jobService: JobService,
  ) {}

  @Post()
  async create(
    @GetUser('id') userId: string,
    @Param('serverId') serverId: string,
    @Body() dto: CreateTechInstallDto,
  ) {
    const tech = await this.techInstallService.create(userId, serverId, dto);

    // Create a job to install the technology
    await this.jobService.create(userId, {
      server_id: serverId,
      type: 'INSTALL',
      command: dto.tech_name,
    });

    return tech;
  }

  @Get()
  findAll(@GetUser('id') userId: string, @Param('serverId') serverId: string) {
    return this.techInstallService.findAll(userId, serverId);
  }

  @Get(':techId')
  findOne(
    @GetUser('id') userId: string,
    @Param('serverId') serverId: string,
    @Param('techId') techId: string,
  ) {
    return this.techInstallService.findOne(userId, serverId, techId);
  }

  @Delete(':techId')
  remove(
    @GetUser('id') userId: string,
    @Param('serverId') serverId: string,
    @Param('techId') techId: string,
  ) {
    return this.techInstallService.remove(userId, serverId, techId);
  }
}
