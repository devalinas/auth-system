import {
	CanActivate,
	ExecutionContext,
	Injectable,
	NotFoundException
} from '@nestjs/common';

import { ProviderService } from '../provider/provider.service';

/**
 * AuthProviderGuard is a custom guard that checks if the specified provider exists before allowing access to certain routes.
 */
@Injectable()
export class AuthProviderGuard implements CanActivate {
	constructor(private readonly providerService: ProviderService) {}

	/**
	 * This method checks if the specified provider exists by verifying the presence of the provider in the database.
	 * @param context The execution context of the request.
	 * @returns A boolean indicating whether the provider exists.
	 * @throws NotFoundException If the provider does not exist.
	 */
	public canActivate(context: ExecutionContext) {
		const provider = context.switchToHttp().getRequest().params.provider;
		const providerInstance = this.providerService.findByService(provider);

		if (!providerInstance) {
			throw new NotFoundException(
				`Provider ${provider} not found. Please check the provider name and try again...`
			);
		}
		return true;
	}
}
