import {
	BadRequestException,
	Injectable,
	UnauthorizedException
} from '@nestjs/common';

import { TypeBaseProviderOptions } from './types/base-provider.options.types';
import { TypeUserInfo } from './types/user-info.types';

/**
 * BaseOAuthService is an abstract class that provides a base implementation for OAuth authentication services.
 * It defines methods for generating authentication URLs, exchanging authorization codes for access tokens,
 * and retrieving user information from the authentication provider.
 */
@Injectable()
export class BaseOAuthService {
	/** The base URL for the OAuth service. */
	private BASE_URL: string;

	constructor(private readonly options: TypeBaseProviderOptions) {}

	/**
	 * This method extracts user information from the data returned by the authentication provider.
	 * @param data - The data returned by the authentication provider.
	 * @returns A promise that resolves to the user information.
	 */
	protected async extractUserInfo(data: any): Promise<TypeUserInfo> {
		return {
			...data,
			provider: this.options.name
		};
	}

	/**
	 * This method generates the authentication URL for the OAuth service.
	 * It constructs the URL with the necessary query parameters for the OAuth flow.
	 * @returns The authentication URL.
	 */
	public getAuthUrl() {
		const query = new URLSearchParams({
			response_type: 'code',
			client_id: this.options.client_id,
			redirect_uri: this.getRedirectUrl(),
			scope: (this.options.scopes ?? []).join(' '),
			access_type: 'offline',
			prompt: 'select_account'
		});

		return `${this.options.authorize_url}?${query.toString()}`;
	}

	/**
	 * This method exchanges the authorization code for an access token and retrieves the user information from the authentication provider.
	 * @param code - The authorization code received from the authentication provider.
	 * @returns A promise that resolves to the user information.
	 * @throws BadRequestException If the token request fails or if the access token is not received.
	 * @throws UnauthorizedException If the user information request fails.
	 */
	public async findUserByCode(code: string): Promise<TypeUserInfo> {
		const tokenQuery = new URLSearchParams({
			client_id: this.options.client_id,
			client_secret: this.options.client_secret,
            code,
			redirect_uri: this.getRedirectUrl(),
			grant_type: 'authorization_code'
		});

		const tokenRequest = await fetch(this.options.access_url, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/x-www-form-urlencoded',
				Accept: 'application/json'
			},
			body: tokenQuery
		});

		if (!tokenRequest.ok) {
			throw new BadRequestException(
				`Failed to receive the user via ${this.options.profile_url}. Recheck the token access request.`
			);
		}

		const tokens = await tokenRequest.json();

		if (!tokens.access_token) {
			throw new BadRequestException(
				`Failed to receive the access token via ${this.options.access_url}. Recheck the auth code.`
			);
		}

		const userRequest = await fetch(this.options.profile_url, {
			headers: {
				Authorization: `Bearer ${tokens.access_token}`,
				Accept: 'application/json'
			}
		});

		if (!userRequest.ok) {
			throw new UnauthorizedException(
				`Failed to receive the user via ${this.options.profile_url}. Recheck the access token.`
			);
		}

		const user = await userRequest.json();
		const userData = await this.extractUserInfo(user);

		return {
			...userData,
			access_token: tokens.access_token,
			refresh_token: tokens.refresh_token,
			expires_at: tokens.expires_at || tokens.expires_in,
			provider: this.options.name
		};
	}

	/**
	 * This method generates the redirect URL for the OAuth service.
	 * It constructs the URL that the authentication provider will redirect to after the user authorizes the application.
	 * @returns The redirect URL.
	 */
	public getRedirectUrl(): string {
		return `${this.BASE_URL}/api/auth/oauth/callback/${this.options.name}`;
	}

	/**
	 * This setter method sets the base URL for the OAuth service.
	 * @param url - The base URL to be set.
	 */
	set baseUrl(url: string) {
		this.BASE_URL = url;
	}

	/**
	 * This getter method returns the name of the OAuth service.
	 * @returns The name of the OAuth service.
	 */
	get name(): string {
		return this.options.name;
	}

	/**
	 * This getter method returns the access URL for the OAuth service.
	 * @returns The access URL for the OAuth service.
	 */
	get accessUrl(): string {
		return this.options.access_url;
	}

	/**
	 * This getter method returns the profile URL for the OAuth service.
	 * @returns The profile URL for the OAuth service.
	 */
	get profileUrl(): string {
		return this.options.profile_url;
	}

	/**
	 * This getter method returns the scopes for the OAuth service.
	 * @returns The scopes for the OAuth service.
	 */
	get scopes(): string[] {
		return this.options.scopes;
	}
}
