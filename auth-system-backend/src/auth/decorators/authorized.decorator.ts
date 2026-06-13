import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { User } from '@prisma/client';

/**
 * A custom decorator to extract the authenticated user from the request object.
 * It can be used in controller methods to access the user information directly.
 * For example, @Authorized('id') will return the user's id, while @Authorized() will return the entire user object.
 * 
 * @param data - An optional key of the User object to specify which property to return.
 * @param ctx - The execution context of the request, used to access the request object.
 * @returns The authenticated user or a specific property of the user based on the provided data argument.
*/
export const Authorized = createParamDecorator(
	(data: keyof User, ctx: ExecutionContext) => {
		const request = ctx.switchToHttp().getRequest();
		const user = request.user;
		return data ? user[data] : user;
	}
);
