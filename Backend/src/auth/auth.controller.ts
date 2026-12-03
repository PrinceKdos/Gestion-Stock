import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Utilisateur } from '../users/user.entity';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  // POST /auth/login  { "email": "...", "password": "..." }  ->  { access_token, user }
  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.auth.login(dto);
  }

  // GET /auth/profile : utile au front pour connaître l'utilisateur et son rôle
  @UseGuards(JwtAuthGuard)
  @Get('profile')
  profile(@CurrentUser() user: Utilisateur) {
    return user;
  }
}
