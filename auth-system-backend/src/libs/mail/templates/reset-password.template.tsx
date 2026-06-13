import { Body, Heading, Html, Link, Text, Tailwind } from "react-email";
import React from "react";

interface ResetPasswordTemplateProps {
    domain: string;
    token: string;
}

export const ResetPasswordTemplate = ({ domain, token }: ResetPasswordTemplateProps) => {
    const resetUrl = `${domain}/auth/reset-password?token=${token}`;

    return (
        <Tailwind>
            <Html>
                <Body className="text-black">
                    <Heading>Password Reset</Heading>
                    <Text>
                        You requested a password reset.
                        Please reset your password by clicking the link below:
                    </Text>
                    <Link href={resetUrl}>Reset Password</Link>
                    <Text>
                        This link will expire in 1 hour. If you did not request this, please ignore this email.
                    </Text>
                </Body>
            </Html>
        </Tailwind>
    );
};