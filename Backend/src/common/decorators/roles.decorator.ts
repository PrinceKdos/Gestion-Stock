import { SetMetadata } from '@nestjs/common';
import { Role } from '../enums';

export const ROLES_KEY = 'roles';

// Usage : @Roles(Role.GERANT) sur une classe ou une route (cours 13.b)
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);
