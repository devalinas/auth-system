import {
	CanActivate,
	ExecutionContext,
	ForbiddenException,
	Injectable
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { UserRole } from '@prisma/client';

import { ROLES_KEY } from '../decorators/roles.decorator';

/**
 * RolesGuard is a custom guard that checks if the user has the required roles to access certain routes.
 */
@Injectable()
export class RolesGuard implements CanActivate {
	constructor(private readonly reflector: Reflector) {}

	/**
	 * This method checks if the user has the required roles to access certain routes by retrieving the roles from the route's metadata and comparing them with the user's role.
	 * @param context The execution context of the request.
	 * @returns A boolean indicating whether the user has the required roles.
	 * @throws ForbiddenException If the user does not have the required roles.
	 */
	public async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest();
		const roles = this.reflector.getAllAndOverride<UserRole[]>(ROLES_KEY, [
			context.getHandler(),
			context.getClass()
		]);

		if (!roles) return true;

		if (!roles.includes(request.user.role)) {
			throw new ForbiddenException(
				'You do not have permission to access this resource'
			);
		}

		return true;
	}
}
