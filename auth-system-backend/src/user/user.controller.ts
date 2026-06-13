import { UserRole } from '@prisma/client';
import { Body, Controller, Get, HttpCode, HttpStatus, Param, Patch } from '@nestjs/common';

import { Authorization } from '@/auth/decorators/auth.decorator';
import { Authorized } from '@/auth/decorators/authorized.decorator';
import { EmailConfirmationService } from '@/auth/email-confirmation/email-confirmation.service';

import { UserService } from './user.service';
import { UpdateUserDto } from './dto/update-user.dto';

@Controller('users')
export class UserController {
	constructor(
		private readonly userService: UserService,
		private readonly emailConfirmationService: EmailConfirmationService
	) {}

	@Authorization()
	@HttpCode(HttpStatus.OK)
	@Get('profile')
	public async findProfile(@Authorized('id') userId: string) {
		return this.userService.findById(userId);
	}

	@Authorization(UserRole.ADMIN)
	@HttpCode(HttpStatus.OK)
	@Get('by-id/:id')
	public async findById(@Param('id') id: string) {
		return this.userService.findById(id);
	}

	@Authorization()
	@HttpCode(HttpStatus.OK)
	@Patch('profile')
	public async updateProfile(@Authorized('id') userId: string, @Body() dto: UpdateUserDto) {
		const { updatedUser, emailChanged } = await this.userService.update(userId, dto);

		if (emailChanged) {
			await this.emailConfirmationService.sendVerificationToken(updatedUser.email);
		}

		return updatedUser;
	}
}
