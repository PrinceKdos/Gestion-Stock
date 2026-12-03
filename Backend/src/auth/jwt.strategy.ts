import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { UsersService } from '../users/users.service';

// Appelée à chaque requête protégée : lit le token "Authorization: Bearer ..."
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    config: ConfigService,
    private readonly users: UsersService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false, // un token expiré est refusé (401)
      secretOrKey: config.getOrThrow<string>('JWT_SECRET'),
    });
  }

  // Le token est valide : on recharge l'utilisateur en base.
  // Ainsi un compte désactivé perd l'accès immédiatement (RG2), même avec un token valide.
  async validate(payload: { sub: number }) {
    const user = await this.users.findOneOrNull(payload.sub);
    if (!user || !user.actif) throw new UnauthorizedException();
    return user; // devient req.user
  }
}
