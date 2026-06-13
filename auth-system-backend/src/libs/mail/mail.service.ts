import { MailerService } from '@nestjs-modules/mailer';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { render } from 'react-email';
import { ConfirmationTemplate } from './templates/confirmation.template';
import { ResetPasswordTemplate } from './templates/reset-password.template';
import { TwoFactorAuthTemplate } from './templates/two-factor-auth.template';

/**
 * MailService is responsible for sending various types of emails, including confirmation emails, password reset emails, and two-factor authentication (2FA) token emails.
 */
@Injectable()
export class MailService {
    constructor(
        private readonly mailerService: MailerService,
        private readonly configService: ConfigService
    ) {}

    /**
     * This method sends a confirmation email to the specified email address with the provided token.
     * @param email The email address to send the confirmation email to.
     * @param token The token to include in the confirmation email.
     * @returns A boolean indicating whether the confirmation email was successfully sent.
     */
    public async sendConfirmationEmail(email: string, token: string) {
        const domain = this.configService.getOrThrow<string>('ALLOWED_ORIGIN');
        const template = await render(ConfirmationTemplate({ domain, token }));

        return this.sendMail(email, 'Email Confirmation', template);
    }

    /**
     * This method sends a password reset email to the specified email address with the provided token.
     * @param email The email address to send the password reset email to.
     * @param token The token to include in the password reset email.
     * @returns A boolean indicating whether the password reset email was successfully sent.
     */
    public async sendPasswordResetEmail(email: string, token: string) {
        const domain = this.configService.getOrThrow<string>('ALLOWED_ORIGIN');
        const template = await render(ResetPasswordTemplate({ domain, token }));

        return this.sendMail(email, 'Password Reset', template);
    }

    /**
     * This method sends a two-factor authentication (2FA) token email to the specified email address with the provided token.
     * @param email The email address to send the 2FA token email to.
     * @param token The token to include in the 2FA token email.
     * @returns A boolean indicating whether the 2FA token email was successfully sent.
     */
    public async sendTwoFactorTokenEmail(email: string, token: string) {
        const template = await render(TwoFactorAuthTemplate({ token }));

        return this.sendMail(email, 'Two-Factor Authentication Token', template);
    }

    /**
     * This private method sends an email using the MailerService with the specified email address, subject, and HTML content.
     * @param email The email address to send the email to.
     * @param subject The subject of the email (description).
     * @param html The HTML content of the email - template.
     * @returns A boolean indicating whether the email was successfully sent.
     */
    private sendMail(email: string, subject: string, html: string) {
        return this.mailerService.sendMail({
            to: email,
            subject,
            html,
        });
    }
}
