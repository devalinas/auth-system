import { SetMetadata } from '@nestjs/common';
import { UserRole } from '@prisma/client';

export const ROLES_KEY = 'roles';

/**
 * Decorator to set roles metadata for route handlers. This allows for role-based access control in the application.
 * @param roles The roles that are allowed to access the route handler. This can be one or more roles defined in the UserRole enum.
 * @returns A decorator function that sets the roles metadata for the route handler.
 */
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);
