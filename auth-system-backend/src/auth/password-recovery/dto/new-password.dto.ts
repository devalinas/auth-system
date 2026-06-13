import { IsNotEmpty, IsString, MinLength } from 'class-validator';

/**
 * NewPasswordDto is a Data Transfer Object (DTO) that represents the structure of the data required for a user to set a new password.
 * It includes validation rules to ensure that the password is not empty, is a string, and has a minimum length of 6 characters.
 */
export class NewPasswordDto {
    @IsNotEmpty({ message: "Password is required" })
    @IsString({ message: "Password must be a string" })
    @MinLength(6, { message: "Password must be at least 6 characters long" })
    password: string;
}