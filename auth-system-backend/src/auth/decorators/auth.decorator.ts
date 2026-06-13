import { applyDecorators, UseGuards } from '@nestjs/common';
import { UserRole } from '@prisma/client';

import { AuthGuard } from '../guards/auth.guard';
import { RolesGuard } from '../guards/roles.guard';
import { Roles } from './roles.decorator';

/**
 * Decorator for the user's authorization. It can be used to protect routes and restrict access to certain roles.
 * 
 * If no roles are provided, the route will be protected by the AuthGuard only, allowing any authenticated user to access it. 
 * If roles are provided, the route will be protected by both the AuthGuard and the RolesGuard, allowing only users with the specified roles to access it.
 * 
 * @param roles The array of roles that are allowed to access the route.
 * @returns A combination of the Roles decorator and the necessary guards.
 */
export function Authorization(...roles: UserRole[]) {
	if (roles.length > 0) {
		return applyDecorators(
			Roles(...roles),
			UseGuards(AuthGuard, RolesGuard)
		);
	}
	return applyDecorators(UseGuards(AuthGuard));
}
