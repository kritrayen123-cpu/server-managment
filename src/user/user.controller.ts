import { Controller, Get, UseGuards,  } from '@nestjs/common';
import { JwtGuard } from '../auth/jwt.guard';
import { UserService } from './user.service';
import { GetUser } from 'src/auth/get-user.decorator';

@Controller('user')
export class UserController {
  constructor(private userService: UserService) {}
  
  @UseGuards(JwtGuard)
  @Get('profile')
  getProfile(@GetUser() user) {
  return this.userService.getMe(user.userId);
}
  
}