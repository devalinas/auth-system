import {
	BadRequestException,
	Injectable,
	NotFoundException
} from '@nestjs/common';
import { TokenType } from '@prisma/client';
import { hash } from 'argon2';

import { generateToken } from '@/libs/token/token.helper';
import { MailService } from '@/libs/mail/mail.service';
import { PrismaService } from '@/prisma/prisma.service';
import { UserService } from '@/user/user.service';

import { NewPasswordDto } from './dto/new-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';

/**
 * PasswordRecoveryService is a service that handles the logic for password recovery.
 * It provides methods for resetting a user's password and setting a new password using a token.
 */
@Injectable()
export class PasswordRecoveryService {
	constructor(
		private readonly prismaService: PrismaService,
		private readonly userService: UserService,
		private readonly mailService: MailService
	) {}

	/**
	 * This method handles the password reset process by checking if the user exists, generating a password reset token, and sending a password reset email to the user.
	 * @param dto The data transfer object containing the user's email.
	 * @returns A boolean indicating whether the password reset email was sent successfully.
	 * @throws NotFoundException if the user does not exist.
	 */
	public async resetPassword(dto: ResetPasswordDto) {
		const existingUser = await this.userService.findByEmail(dto.email);
		if (!existingUser) {
			throw new NotFoundException(
				'User not found. Please check the email address and try again.'
			);
		}

		const passwordResetToken = await generateToken(
			this.prismaService,
			existingUser.email,
			TokenType.PASSWORD_RESET,
			3600 * 1000
		);
		await this.mailService.sendPasswordResetEmail(
			passwordResetToken.email,
			passwordResetToken.token
		);

		return true;
	}

	/**
	 * This method handles setting a new password for a user by validating the provided token, checking its expiration, and updating the user's password.
	 * @param dto The data transfer object containing the new password.
	 * @param token The token used to validate the password reset request.
	 * @returns A boolean indicating whether the password was successfully updated.
	 * @throws NotFoundException If the token or user does not exist.
	 * @throws BadRequestException If the token has expired.
	 */
	public async newPassword(dto: NewPasswordDto, token: string) {
		const existingToken = await this.prismaService.token.findFirst({
			where: { token, type: TokenType.PASSWORD_RESET }
		});

		if (!existingToken) {
			throw new NotFoundException(
				'Token not found. Please check the token and try again.'
			);
		}

		if (existingToken.expiresAt < new Date()) {
			throw new BadRequestException(
				'Token has expired. Please request a new password reset.'
			);
		}

		const existingUser = await this.userService.findByEmail(
			existingToken.email
		);
		if (!existingUser) {
			throw new NotFoundException(
				'User not found. Please check the email address and try again.'
			);
		}

		await this.prismaService.user.update({
			where: { id: existingUser.id },
			data: { password: await hash(dto.password) }
		});
		await this.prismaService.token.delete({
			where: {
				id: existingToken.id,
				type: TokenType.PASSWORD_RESET
			}
		});

		return true;
	}

}
