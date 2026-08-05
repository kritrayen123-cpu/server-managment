import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  UseGuards,
} from '@nestjs/common';
import { ConfigFileService } from './config-file.service';
import { JwtGuard } from '../auth/jwt.guard';
import { GetUser } from '../auth/get-user.decorator';

@UseGuards(JwtGuard)
@Controller('servers/:serverId/config')
export class ConfigFileController {
  constructor(private configFileService: ConfigFileService) {}

  @Post()
  create(
    @GetUser('id') userId: string,
    @Param('serverId') serverId: string,
    @Body() data: any,
  ) {
    return this.configFileService.create(userId, serverId, data);
  }

  @Get()
  findAll(@GetUser('id') userId: string, @Param('serverId') serverId: string) {
    return this.configFileService.findAll(userId, serverId);
  }

  @Get(':fileId')
  findOne(
    @GetUser('id') userId: string,
    @Param('serverId') serverId: string,
    @Param('fileId') fileId: string,
  ) {
    return this.configFileService.findOne(userId, serverId, fileId);
  }

  @Put(':fileId')
  update(
    @GetUser('id') userId: string,
    @Param('serverId') serverId: string,
    @Param('fileId') fileId: string,
    @Body() data: any,
  ) {
    return this.configFileService.update(userId, serverId, fileId, data);
  }

  @Delete(':fileId')
  remove(
    @GetUser('id') userId: string,
    @Param('serverId') serverId: string,
    @Param('fileId') fileId: string,
  ) {
    return this.configFileService.remove(userId, serverId, fileId);
  }
}
