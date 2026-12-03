import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Utilisateur } from '../../users/user.entity';

// Récupère l'utilisateur connecté (rempli par JwtStrategy.validate) : @CurrentUser() user
export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): Utilisateur => {
    return ctx.switchToHttp().getRequest().user;
  },
);
