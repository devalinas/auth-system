import {
	ConflictException,
	forwardRef,
	Inject,
	Injectable,
	InternalServerErrorException,
	UnauthorizedException
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AuthMethod, User } from '@prisma/client';
import { verify } from 'argon2';
import { Request, Response } from 'express';

import { UserService } from '../user/user.service';
import { PrismaService } from '@/prisma/prisma.service';

import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { EmailConfirmationService } from './email-confirmation/email-confirmation.service';
import { ProviderService } from './provider/provider.service';
import { TwoFactorAuthService } from './two-factor-auth/two-factor-auth.service';

@Injectable()
export class AuthService {
	constructor(
		private readonly userService: UserService,
		private readonly configService: ConfigService,
		private readonly providerService: ProviderService,
		private readonly prismaService: PrismaService,
		@Inject(forwardRef(() => EmailConfirmationService))
		private readonly emailConfirmationService: EmailConfirmationService,
		private readonly twoFactorAuthService: TwoFactorAuthService
	) {}

	public async register(req: Request, dto: RegisterDto) {
		const isExists = await this.userService.findByEmail(dto.email)
		if (isExists) {
			throw new ConflictException(
				'Registration failed: Email already exists. Please use a different email address'
			);
		}

		const newUser = await this.userService.create(
			dto.email,
			dto.password,
			dto.name,
			'',
			AuthMethod.CREDENTIALS,
			false
		);

		await this.emailConfirmationService.sendVerificationToken(newUser.email);

		return {
			message: 'Registration successful! Please check your email to confirm your account.',
		}
	}

	public async login(req: Request, dto: LoginDto) {
		const user = await this.userService.findByEmail(dto.email)
		if (!user || !user.password) {
			throw new UnauthorizedException(
				'Login failed: Invalid credentials. Please check your email and password.'
			);
		}

		const isPasswordValid = await verify(user.password, dto.password)
		if (!isPasswordValid) {
			throw new UnauthorizedException(
				'Login failed: Invalid credentials. Please check your email and password.'
			);
		}

		if (!user.isEmailVerified) {
			await this.emailConfirmationService.sendVerificationToken(user.email);
			throw new UnauthorizedException(
				'Login failed: Email not verified. A new verification email has been sent to your inbox. Please check your email and confirm your account before logging in.'
			);
		}

		if (user.isTwoFactorAuthEnabled) {
			if (!dto.code) {
				await this.twoFactorAuthService.sendTwoFactorToken(user.email);
				return {
					message: 'Two-factor authentication code sent. Please check your email and provide the code to complete the login process.'
				}
			}

			await this.twoFactorAuthService.validateTwoFactorToken(
				user.email,
				dto.code
			);
		}

		return this.saveSession(req, user);
	}

	public async extractProfileFromCode(req: Request, provider: string, code: string) {
		const providerInstance = this.providerService.findByService(provider);
		const profile = await providerInstance.findUserByCode(code);

		const account = await this.prismaService.account.findFirst({
			where: {
				providerAccountId: profile.id,
				provider: profile.provider
			}
		});

		let user = account?.userId ? await this.userService.findById(account.userId) : null;

		if (user) return this.saveSession(req, user);

		user = await this.userService.create(
			profile.email,
			'',
			profile.name,
			profile.picture,
			AuthMethod[profile.provider.toUpperCase()],
			true
		);

		await this.prismaService.account.create({
			data: {
				type: 'oauth',
				provider: profile.provider,
				providerAccountId: profile.id,
				accessToken: profile.access_token,
				refreshToken: profile.refresh_token,
				expiresAt: profile.expires_at,
				userId: user.id
			}
		});

		return this.saveSession(req, user);
	}

	public async logout(req: Request, res: Response): Promise<void> {
		return new Promise((resolve, reject) => {
			req.session.destroy(err => {
				if (err) {
					return reject(
						new InternalServerErrorException(
							'Failed to destroy session. Please try again...'
						)
					);
				}

				res.clearCookie(
					this.configService.getOrThrow<string>('SESSION_NAME')
				);
				resolve();
			})
		})
	}

	public async saveSession(req: Request, user: Omit<User, 'password'> & { password?: string }) {
		return new Promise((resolve, reject) => {
			req.session.regenerate(err => {
				if (err) {
					return reject(
						new InternalServerErrorException(
							'Failed to regenerate session. Please try again...'
						)
					);
				}

				req.session.userId = user.id;
				req.session.save(err2 => {
					if (err2) {
						return reject(
							new InternalServerErrorException(
								'Failed to save session. Please try again...'
							)
						);
					}

					const { password, ...publicUser } = user as any;
					resolve({ user: publicUser });
				});
			});
		});
	}
}
