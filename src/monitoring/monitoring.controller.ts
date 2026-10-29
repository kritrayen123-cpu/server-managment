import {
  Controller,
  Get,
  Param,
  UseGuards,
} from '@nestjs/common';

import { JwtGuard } from '../auth/jwt.guard';
import { GetUser } from '../auth/get-user.decorator';
import { MonitoringService } from './monitoring.service';

@Controller('monitoring')
@UseGuards(JwtGuard)
export class MonitoringController {
  constructor(
    private readonly monitoringService: MonitoringService,
  ) {}

  @Get(':serverId')
  getMetrics(
    @GetUser('id') userId: string,
    @Param('serverId') serverId: string,
  ) {
    return this.monitoringService.getMetrics(userId, serverId);
  }
}