import { TokenType } from '@prisma/client';
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';

import { generateNumericToken } from '@/libs/token/token.helper';
import { MailService } from '@/libs/mail/mail.service';
import { PrismaService } from '@/prisma/prisma.service';

/**
 * TwoFactorAuthService is responsible for handling two-factor authentication (2FA) operations, including sending and validating 2FA tokens.
 */
@Injectable()
export class TwoFactorAuthService {
    constructor(
        private readonly mailService: MailService, 
        private readonly prismaService: PrismaService
    ) {}

    /**
     * This method validates a two-factor authentication (2FA) token for a given email.
     * @param email The email address associated with the 2FA token.
     * @param code The 2FA token to validate.
     * @returns A boolean indicating whether the 2FA token is valid.
     * @throws NotFoundException If the 2FA token is not found.
     * @throws BadRequestException If the 2FA token is invalid or expired.
     */
    public async validateTwoFactorToken(email: string, code: string) {
        const existingToken = await this.prismaService.token.findFirst({
            where: {
                email,
                type: TokenType.TWO_FACTOR_AUTH,
            }
        });

        if (!existingToken) {
            throw new NotFoundException(
                'Not found 2FA token. Please request a new one.'
            );
        }

        if (existingToken.token !== code) {
            throw new BadRequestException(
                'Invalid 2FA token. Please check the code and try again.'
            );
        }

        if (existingToken.expiresAt < new Date()) {
            throw new BadRequestException(
                '2FA token has expired. Please request a new one.'
            );
        }

        await this.prismaService.token.delete({
            where: {
                id: existingToken.id,
                type: TokenType.TWO_FACTOR_AUTH
            }
        });

        return true;
    }

    /**
     * This method generates a new two-factor authentication (2FA) token for a given email and sends it via email.
     * @param email The email address to send the 2FA token to.
     * @returns A boolean indicating whether the 2FA token was successfully sent.
     */
    public async sendTwoFactorToken(email: string) {
        const twoFactorToken = await generateNumericToken(
            this.prismaService,
            email,
            TokenType.TWO_FACTOR_AUTH,
            300000
        );
        await this.mailService.sendTwoFactorTokenEmail(twoFactorToken.email, twoFactorToken.token);

        return true;
    }
}
