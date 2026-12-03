import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Role } from '../enums';
import { ROLES_KEY } from '../decorators/roles.decorator';

// Vérifie le rôle de l'utilisateur (cours 13.b). À placer APRÈS JwtAuthGuard.
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(ctx: ExecutionContext): boolean {
    // Rôles demandés par @Roles() (la route prime sur la classe)
    const requis = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      ctx.getHandler(),
      ctx.getClass(),
    ]);
    if (!requis || requis.length === 0) return true; // pas de @Roles : tout utilisateur connecté

    const { user } = ctx.switchToHttp().getRequest();
    if (!user) return false;

    // Héritage du diagramme : le Propriétaire a aussi tous les droits du Gérant
    const roles: Role[] =
      user.role === Role.PROPRIETAIRE
        ? [Role.PROPRIETAIRE, Role.GERANT]
        : [user.role];

    return requis.some((r) => roles.includes(r));
  }
}
