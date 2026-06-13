import { ConfigService } from '@nestjs/config';

import { TypeOptions } from '@/auth/provider/provider.const';
import { GithubProvider } from '@/auth/provider/services/github.provider';
import { GoogleProvider } from '@/auth/provider/services/google.provider';

export const getProvidersConfig = async (
	configService: ConfigService
): Promise<TypeOptions> => ({
	baseUrl: configService.getOrThrow<string>('APP_URL'),
	services: [
		new GoogleProvider({
			client_id: configService.getOrThrow<string>('GOOGLE_CLIENT_ID'),
			client_secret: configService.getOrThrow<string>(
				'GOOGLE_CLIENT_SECRET'
			),
			scopes: ['email', 'profile']
		}),
		new GithubProvider({
			client_id: configService.getOrThrow<string>('GITHUB_CLIENT_ID'),
			client_secret: configService.getOrThrow<string>(
				'GITHUB_CLIENT_SECRET'
			),
			scopes: ['read:user', 'user:email']
		})
	]
});
