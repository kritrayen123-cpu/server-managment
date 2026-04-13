import {
  Controller, Get, Post, Patch,
  Delete, Param, Body, UseGuards,
  Req,
} from '@nestjs/common';
import { ServerService } from './server.service';
import { CreateServerDto } from '../dtos/create-server.dto';
import { UpdateServerDto } from '../dtos/update-server.dto';
import { JwtGuard } from '../auth/jwt.guard';
import { GetUser } from '../auth/get-user.decorator';

@UseGuards(JwtGuard)       
@Controller('servers')
export class ServerController {
  constructor(private serversService: ServerService) {}

  
  @Post()
  create(@GetUser('id') userId: string, @Body() dto: CreateServerDto) {
    return this.serversService.create(userId, dto);
  }

  @Get()
  findAll(@GetUser('id') userId: string) {
    return this.serversService.findAll(userId);
  }

  
  @Get(':id')
  findOne(@GetUser('id') userId: string, @Param('id') id: string) {
    return this.serversService.findOne(userId, id);
  }

  
  @Patch(':id')
  update(
    @GetUser('id') userId: string,
    @Param('id') id: string,
    @Body() dto: UpdateServerDto,
  ) {
    return this.serversService.update(userId, id, dto);
  }

  
  @Delete(':id')
  remove(@GetUser('id') userId: string, @Param('id') id: string) {
    return this.serversService.remove(userId, id);
  }

  @Get(':id/test')
  testConnection(@Req() req, @Param('id') id: string) {
    return this.serversService.testConnection(req.user.id, id);
  }

  @Post(':id/command')
  runCommand(
    @Req() req,
    @Param('id') id: string,
    @Body('command') command: string,
  ) {
    return this.serversService.runCommand(req.user.id, id, command);
  }
}
