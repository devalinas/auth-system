import {
	NotFoundException,
	BadRequestException,
	forwardRef,
	Inject,
	Injectable
} from '@nestjs/common';
import { TokenType } from '@prisma/client';
import { Request } from 'express';

import { generateToken } from '@/libs/token/token.helper';
import { MailService } from '@/libs/mail/mail.service';
import { PrismaService } from '@/prisma/prisma.service';
import { UserService } from '@/user/user.service';

import { AuthService } from '../auth.service';

import { ConfirmationDto } from './dto/confirmation.dto';

/**
 * Service responsible for handling email confirmation logic.
 * This service provides methods to send verification tokens and confirm user emails.
 */
@Injectable()
export class EmailConfirmationService {
	constructor(
		private readonly prismaService: PrismaService,
		private readonly mailService: MailService,
		private readonly userService: UserService,
		// forwardRef to access AuthService without circular dependency issues
		@Inject(forwardRef(() => AuthService))
		private readonly authService: AuthService
	) {}

	/**
	 * Confirms a user's email using a verification token.
	 * @param req The HTTP request object.
	 * @param dto The data transfer object containing the verification token.
	 * @returns The result of the email confirmation process.
	 * @throws NotFoundException If the token or user is not found.
	 * @throws BadRequestException If the token has expired.
	 */
	public async newVerification(req: Request, dto: ConfirmationDto) {
		const existingToken = await this.prismaService.token.findUnique({
			where: {
				token: dto.token,
				type: TokenType.EMAIL_VERIFICATION
			}
		});

		if (!existingToken) {
			throw new NotFoundException(
				'Not found verification token. Please request a new one.'
			);
		}

		if (existingToken.expiresAt < new Date()) {
			throw new BadRequestException(
				'Verification token has expired. Please request a new one.'
			);
		}

		const existingUser = await this.userService.findByEmail(
			existingToken.email
		);
		if (!existingUser) {
			throw new NotFoundException('User not found for the provided email');
		}

		await this.prismaService.user.update({
			where: { id: existingUser.id },
			data: { isEmailVerified: true }
		});

		await this.prismaService.token.delete({
			where: {
				id: existingToken.id,
				type: TokenType.EMAIL_VERIFICATION
			}
		});

		return this.authService.saveSession(req, existingUser);
	}

	/**
	 * Sends a verification token to the user's email.
	 * @param email The email address of the user.
	 * @returns A boolean indicating whether the email was sent successfully.
	 */
	public async sendVerificationToken(email: string) {
		const verificationToken = await generateToken(
			this.prismaService,
			email,
			TokenType.EMAIL_VERIFICATION,
			3600 * 1000
		);
		await this.mailService.sendConfirmationEmail(verificationToken.email, verificationToken.token);
		return true;
	}
}
