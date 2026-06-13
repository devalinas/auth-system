import { hash } from 'argon2';
import { Injectable, NotFoundException } from '@nestjs/common';
import { AuthMethod } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateUserDto } from './dto/update-user.dto';

/**
 * UserService is responsible for handling user-related operations, including finding users by ID or email, creating new users, and updating existing users.
 */
@Injectable()
export class UserService {
	constructor(private readonly prisma: PrismaService) {}

	/**
	 * This method finds a user by their unique ID. It retrieves the user from the database, omitting the password field and including associated accounts. 
	 * If the user is not found, it throws a NotFoundException.
	 * @param id The unique identifier of the user.
	 * @returns The user object without the password field.
	 */
	public async findById(id: string) {
		const user = await this.prisma.user.findUnique({
			where: { id },
			omit: { password: true },
			include: { accounts: true }
		});

		if (!user) {
			throw new NotFoundException(
				'This user not found. Please check the provided ID and try again'
			)
		}

		return user;
	}

	/**
	 * This method finds a user by their email address. It retrieves the user from the database, including associated accounts.
	 * @param email The email address of the user.
	 * @returns The user object with associated accounts.
	 */
	public async findByEmail(email: string) {
		return await this.prisma.user.findUnique({
			where: { email },
			include: { accounts: true }
		});
	}

	/**
	 * This method creates a new user in the database with the provided email, password, display name, picture, authentication method, and email verification status.
	 * It hashes the password before storing it in the database. The created user object is returned, including associated accounts.
	 * @param email The email address of the user.
	 * @param password The password of the user.
	 * @param displayName The display name of the user.
	 * @param picture The profile picture of the user.
	 * @param method The authentication method of the user.
	 * @param isEmailVerified Indicates whether the user's email is verified.
	 * @returns The created user object with associated accounts.
	 */
	public async create(
		email: string,
		password: string,
		displayName: string,
		picture: string,
		method: AuthMethod,
        isEmailVerified: boolean
	) {
        const user = await this.prisma.user.create({
            data: {
                email,
                password: password ? await hash(password) : '',
                displayName,
                picture,
                method,
                isEmailVerified
            },
            include: { accounts: true }
        });

        return user;
    }

	/**
	 * This method updates an existing user's information in the database. It checks if the email has changed and updates the email verification status accordingly.
	 * @param id The unique identifier of the user to be updated.
	 * @param dto The data transfer object containing the updated user information.
	 * @returns An object containing the updated user and a boolean indicating if the email was changed.
	 */
	public async update(id: string, dto: UpdateUserDto) {
		const user = await this.findById(id);
		const emailChanged = !!dto.email && dto.email !== user.email;

		const updatedUser = await this.prisma.user.update({
			where: { id: user.id },
			omit: { password: true },
			data: {
				displayName: dto.displayName,
				email: dto.email,
				isTwoFactorAuthEnabled: dto.isTwoFactorAuthEnabled,
				...(emailChanged && { isEmailVerified: false })
			}
		});

		return { updatedUser, emailChanged };
	}
}
