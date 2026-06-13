import {
	ValidationArguments,
	ValidatorConstraint,
	ValidatorConstraintInterface
} from 'class-validator';

import { RegisterDto } from '@/auth/dto/register.dto';

@ValidatorConstraint({ name: 'PasswordMatch', async: false })
export class PasswordMatch implements ValidatorConstraintInterface {
	public validate(
		passwordConfirmation: string,
		args: ValidationArguments
	): boolean {
		const object = args.object as RegisterDto
		return object.password === passwordConfirmation
	}

	public defaultMessage(args: ValidationArguments): string {
		return 'Password confirmation does not match password'
	}
}
