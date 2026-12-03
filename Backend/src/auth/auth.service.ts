import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import { LogsService } from '../logs/logs.service';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersService,
    private readonly jwt: JwtService,
    private readonly logs: LogsService,
  ) {}

  async login(dto: LoginDto) {
    const user = await this.users.findByEmailAvecMotDePasse(dto.email);

    // Même message dans tous les cas : on ne révèle pas si l'email existe
    const ok = user && user.actif && (await bcrypt.compare(dto.password, user.motDePasseHash));
    if (!ok) throw new UnauthorizedException('Email ou mot de passe incorrect');

    // Le token ne contient aucune donnée sensible (jamais de mot de passe)
    const payload = { sub: user.id, email: user.email, role: user.role };

    await this.logs.enregistrer({
      action: 'CONNEXION',
      entite: 'UTILISATEUR',
      entiteId: user.id,
      utilisateurId: user.id,
    });

    return {
      access_token: this.jwt.sign(payload),
      user: { id: user.id, nom: user.nom, email: user.email, role: user.role },
    };
  }
}
