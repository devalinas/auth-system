import { IsNotEmpty, IsString } from 'class-validator';

/**
 * Data Transfer Object (DTO) for email confirmation.
 * This class defines the structure and validation rules for the email confirmation request payload.
 */
export class ConfirmationDto {
	@IsString({ message: 'Token must be a string' })
	@IsNotEmpty({ message: 'Token must not be empty' })
	token: string;
}
