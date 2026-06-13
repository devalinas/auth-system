import { IsEmail, IsNotEmpty } from 'class-validator';

/**
 * ResetPasswordDto is a Data Transfer Object (DTO) that represents the structure of the data required for a user to reset their password.
 * 
 */
export class ResetPasswordDto {
    @IsEmail({}, { message: "Invalid email address" })
    @IsNotEmpty({ message: "Email is required" })
    email: string;
}