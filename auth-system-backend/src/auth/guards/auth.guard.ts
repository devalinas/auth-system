import {
    CanActivate,
    ExecutionContext,
    UnauthorizedException,
    Injectable
} from '@nestjs/common';

import { UserService } from '@/user/user.service';

/**
 * AuthGuard is a custom guard that checks if the user is authenticated before allowing access to certain routes.
 */
@Injectable()
export class AuthGuard implements CanActivate {
    constructor(private readonly userService: UserService) {}

    /**
     * This method checks if the user is authenticated by verifying the presence of a userId in the session.
     * If the user is not authenticated, it throws an UnauthorizedException.
     * If the user is authenticated, it retrieves the user details from the database and attaches them to the request object.
     * @param context The execution context of the request.
     * @returns A boolean indicating whether the user is authenticated.
     * @throws UnauthorizedException If the user is not authenticated.
     */
    public async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest();

        if (request.session.userId === undefined) {
            throw new UnauthorizedException(
                'The user is not authenticated. Please log in to access this resource.'
            );
        }

        request.user = await this.userService.findById(request.session.userId);

        return true;
    }
}
