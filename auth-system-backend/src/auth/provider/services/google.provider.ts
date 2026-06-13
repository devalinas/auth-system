import { BaseOAuthService } from './base-oauth.service';
import { TypeProviderOptions } from './types/provider.options.types';
import { TypeUserInfo } from './types/user-info.types';

/**
 * The GoogleProfile interface represents the structure of the user profile data returned by the Google API.
 * @param aud - The audience for which the token is intended.
 * @param azp - The authorized party (the client ID of the application).
 * @param email - The user's email address.
 * @param email_verified - Indicates whether the user's email address has been verified.
 * @param exp - The expiration time of the token (in seconds since the epoch).
 * @param family_name - The user's family name (last name).
 * @param given_name - The user's given name (first name).
 * @param hd - The hosted domain of the user (if applicable).
 * @param iat - The time at which the token was issued (in seconds since the epoch).
 * @param iss - The issuer of the token.
 * @param jti - A unique identifier for the token.
 * @param locale - The user's locale (language and region).
 * @param name - The user's full name.
 * @param nbf - The time before which the token is not valid (in seconds since the epoch).
 * @param picture - The URL of the user's profile picture.
 * @param sub - The unique identifier for the user.
 * @param access_token - The access token issued to the client.
 * @param refresh_token - The refresh token issued to the client (if applicable).
 */
interface GoogleProfile extends Record<string, any> {
	aud: string;
	azp: string;
	email: string;
	email_verified: boolean;
	exp: number;
	family_name?: string;
	given_name: string;
	hd?: string;
	iat: number;
	iss: string;
	jti?: string;
	locale?: string;
	name: string;
	nbf?: number;
	picture: string;
	sub: string;
	access_token: string;
	refresh_token?: string;
}

/**
 * The GoogleProvider class extends the BaseOAuthService class and provides functionality specific to Google authentication.
 * It uses the Google OAuth endpoints for authorization, access token retrieval, and user profile information.
 */
export class GoogleProvider extends BaseOAuthService {
	constructor(options: TypeProviderOptions) {
		super({
			name: 'google',
			authorize_url: 'https://accounts.google.com/o/oauth2/v2/auth',
			access_url: 'https://oauth2.googleapis.com/token',
			profile_url: 'https://www.googleapis.com/oauth2/v3/userinfo',
			scopes: options.scopes,
			client_id: options.client_id,
			client_secret: options.client_secret
		});
	}

	/**
	 * This method extracts user information from the Google profile data and maps it to the TypeUserInfo structure.
	 * @param data - The Google profile data.
	 * @returns The mapped user information.
	 */
	public async extractUserInfo(data: GoogleProfile): Promise<TypeUserInfo> {
		return super.extractUserInfo({
			id: data.sub,
			email: data.email,
			name: data.name,
			picture: data.picture
		});
	}
}
