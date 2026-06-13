import {
	IsEmail,
	IsNotEmpty,
	IsString,
	MinLength,
	Validate
} from 'class-validator';
import { PasswordMatch } from '@/libs/common/decorators/pass-match.decorator';

/**
 * Data Transfer Object (DTO) for user registration.
 * This class defines the structure and validation rules for the registration request payload.
 */
export class RegisterDto {
	@IsString({ message: 'Name must be a string' })
	@IsNotEmpty({ message: 'Name is required' })
	name: string

	@IsString({ message: 'Email must be a string' })
	@IsEmail({}, { message: 'Invalid email address' })
	@IsNotEmpty({ message: 'Email is required' })
	email: string

	@IsString({ message: 'Password must be a string' })
	@IsNotEmpty({ message: 'Password is required' })
	@MinLength(6, { message: 'Password must be at least 6 characters long' })
	password: string

	@IsString({ message: 'Password confirmation must be a string' })
	@IsNotEmpty({ message: 'Password confirmation is required' })
	@MinLength(6, {
		message: 'Password confirmation must be at least 6 characters long'
	})
	@Validate(PasswordMatch, {
		message: 'Password confirmation does not match password'
	})
	passwordConfirmation: string
}
