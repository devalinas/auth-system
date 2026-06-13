import { IsBoolean, IsEmail, IsNotEmpty, IsString } from 'class-validator';

/**
 * UpdateUserDto is a Data Transfer Object (DTO) used for updating user information.
 * It includes validation rules for the display name, email, and two-factor authentication status.
 */
export class UpdateUserDto {
    @IsString({ message: 'Name must be a string' })
    @IsNotEmpty({ message: 'Name is required' })
    displayName: string;

    @IsString({ message: 'Email must be a string' })
    @IsNotEmpty({ message: 'Email is required' })
    @IsEmail({}, { message: 'Email must be a valid email address' })
    email: string;

    @IsBoolean({ message: 'isTwoFactorAuthEnabled must be a boolean' })
    isTwoFactorAuthEnabled: boolean;
}