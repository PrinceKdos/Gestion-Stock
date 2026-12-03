import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

// Exige un token JWT valide ("Bearer ...") : c'est le "Se connecter" inclus partout (RG1)
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}
